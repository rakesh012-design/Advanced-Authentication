//import  {mailtrapClient,sender} from './mailtrap-config.js'
import {VERIFICATION_EMAIL_TEMPLATE} from './emailTemplate.js'

export const sendVerificationEmail=async(email,verificationToken)=>{
  const recipient=[{email}]
  try{
    const response=await  mailtrapClient.send({
      from:sender,
      to:recipient,
      subject:"Verify your email",
      html:VERIFICATION_EMAIL_TEMPLATE.replace("{verificationCode}",verificationToken),
      //text:"random check",
      category:"Email Verification"
    })

    console.log('email sent successfully to ',recipient,response)
  }catch(e){
    console.log('error while sending verification email',e)
    throw new Error('Error while sending verification email',e.message)
  }
}