<?php
declare(strict_types=1);
header('Content-Type: application/json; charset=utf-8');header('Cache-Control: no-store');
function reply(int $code,array $data): never {http_response_code($code);echo json_encode($data);exit;}
$private=dirname(__DIR__,2).'/private';$file=$private.'/config.php';$c=is_file($file)?require $file:[];
$enabled=!empty($c['enabled']) && !empty($c['sitekey']) && !empty($c['secret']) && is_file($private.'/vendor/autoload.php') && extension_loaded('curl');
if($_SERVER['REQUEST_METHOD']==='GET')reply(200,['enabled'=>$enabled,'sitekey'=>$enabled?$c['sitekey']:'']);
if($_SERVER['REQUEST_METHOD']!=='POST')reply(405,['message'=>'Method not allowed.']);
if(!$enabled)reply(503,['message'=>'Online enquiries are not yet enabled. Please email us.']);
if((int)($_SERVER['CONTENT_LENGTH']??0)>16000)reply(413,['message'=>'Enquiry too large.']);
function field(string $k,int $max): string {$v=$_POST[$k]??'';if(!is_string($v)||strlen($v)>$max||str_contains($v,"\0"))reply(400,['message'=>'Please check your enquiry details.']);return trim($v);}
$ip=$_SERVER['REMOTE_ADDR']??'unknown';$rate=$private.'/rate';if(!is_dir($rate)&&!mkdir($rate,0700,true))reply(503,['message'=>'Please email us instead.']);$fp=fopen($rate.'/'.hash('sha256',$ip),'c+');if(!$fp||!flock($fp,LOCK_EX))reply(503,['message'=>'Please email us instead.']);$times=json_decode(stream_get_contents($fp),true)?:[];$times=array_values(array_filter($times,fn($t)=>is_int($t)&&$t>time()-900));if(count($times)>=5){fclose($fp);reply(429,['message'=>'Too many attempts. Please try later.']);}$times[]=time();ftruncate($fp,0);rewind($fp);fwrite($fp,json_encode($times));fclose($fp);
if(field('website',120)!=='')reply(400,['message'=>'Unable to submit enquiry.']);
function invalid(string $field,string $message):never {reply(422,compact('field','message'));}
$name=field('name',480);
$business=field('business',480);
$email=field('email',254);
$phone=field('phone',40);
$interest=field('interest',120);
$preference=field('preference',40);
$message=field('message',12000);
$allowed=['General enquiry','Free trial','Request a call','Call handling & diary bookings','Administrative support','Pricing and packages','Starter package','Growth package','Scale package','Custom package','Quotes, estimates & follow-ups','Invoicing & payment chasing','Purchase orders & supplier admin','Certificates, warranties & renewals','Software & record management'];
if(!in_array($interest,$allowed,true))invalid('interest','Choose an enquiry type.');
if(!in_array($preference,['No preference','Email','Telephone','WhatsApp'],true))invalid('preference','Choose a contact preference.');
if($name===''||preg_match('/[\r\n]/',$name.$business))invalid('name','Please check the name and business fields.');
if(!filter_var($email,FILTER_VALIDATE_EMAIL)||preg_match('/[\r\n]/',$email))invalid('email','Enter a valid email address.');
if($interest==='General enquiry'&&$message==='')invalid('message','Tell us how we can help.');
$needPhone=$interest==='Request a call'||in_array($preference,['Telephone','WhatsApp'],true);
if(($needPhone||$phone!=='')&&(!preg_match('/^[+()0-9 .-]+$/D',$phone)||!preg_match('/^[0-9]{7,15}$/D',preg_replace('/[^0-9]/','',$phone))))invalid('phone','Please check your phone number.');
$token=field('cf-turnstile-response',2048);if(!$token)reply(400,['check'=>true,'message'=>'Please complete the security check.']);
$ch=curl_init('https://challenges.cloudflare.com/turnstile/v0/siteverify');curl_setopt_array($ch,[CURLOPT_POST=>true,CURLOPT_POSTFIELDS=>http_build_query(['secret'=>$c['secret'],'response'=>$token]),CURLOPT_RETURNTRANSFER=>true,CURLOPT_TIMEOUT=>10]);$result=json_decode((string)curl_exec($ch),true);curl_close($ch);if(empty($result['success']))reply(400,['check'=>true,'message'=>'Security check failed. Please try again.']);
require $private.'/vendor/autoload.php';
function mailer(array $c): PHPMailer\PHPMailer\PHPMailer {
    $m=new PHPMailer\PHPMailer\PHPMailer(true);
    $m->isSMTP();
    $m->Host=$c['smtp_host'];
    $m->Port=(int)$c['smtp_port'];
    $m->SMTPAuth=true;
    $m->Username=$c['smtp_user'];
    $m->Password=$c['smtp_password'];
    $m->SMTPSecure=$c['smtp_encryption'];
    $m->Timeout=15;
    $m->CharSet='UTF-8';
    $m->setFrom($c['from'],'Omnio & Co');
    return $m;
}
try {
    $m=mailer($c);
    $m->addAddress($c['recipient']);
    $m->addReplyTo($email,$name);
    $m->Subject='Website enquiry: '.$interest;
    $m->Body="Name: $name\nBusiness: $business\nEmail: $email\nPhone: $phone\nInterest: $interest\nPreferred contact: $preference\n\n$message";
    $m->send();
} catch(Throwable $e) {
    error_log('Omnio contact delivery failed');
    reply(502,['message'=>'Unable to send. Please contact us directly.']);
}
// The customer acknowledgement is independent of the accepted enquiry.
try {
    $ack=mailer($c);
    $ack->addAddress($email);
    $ack->addReplyTo($c['recipient'],'Omnio & Co');
    $ack->addCustomHeader('Auto-Submitted','auto-replied');
    $ack->Subject='Thank you for contacting Omnio & Co';
    $ack->Body=match($interest){
        'Free trial'=>'Thank you for your interest in our free trial. We’ll be in touch to discuss your requirements and arrange the next steps. Your trial has not started.',
        'Request a call'=>'Thank you for requesting a call. We’ll give you a call during our normal office hours.',
        default=>'Thank you for getting in touch. We’ve received your enquiry and will be in touch shortly.'
    };
    $ack->Body.="\n\nOmnio & Co";
    $ack->send();
} catch(Throwable $e) {
    error_log('Omnio acknowledgement failed after accepting an enquiry');
}
reply(200,['sent'=>true]);
