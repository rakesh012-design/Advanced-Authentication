import {MailtrapClient} from 'mailtrap'
import dotenv from 'dotenv'
import {VERIFICATION_EMAIL_TEMPLATE,WELCOME_PAGE,PASSWORD_RESET_REQUEST_TEMPLATE,PASSWORD_RESET_SUCCESS_TEMPLATE} from './emailTemplate.js'

dotenv.config()

export const sendEmail=async(userEmail,verificationToken)=>{
  
  const TOKEN = process.env.MAIL_TRAP_TOKEN_TWO
  const ENDPOINT=process.env.MAIL_TRAP_END_POINT_TWO

  const client = new MailtrapClient({
    token: TOKEN,
  });

  const sender = {
    email: "hello@demomailtrap.co",
    name: "Mailtrap Test",
  };
  const recipients = [
    {
      email: userEmail,
    }
  ];
  try{
    client
      .send({
        from: sender,
        to: recipients,
        subject: "Verification Code",
        html:VERIFICATION_EMAIL_TEMPLATE.replace("{verificationCode}",verificationToken),
        category: "Integration Test",
      })
  }catch(e){
    console.log('error while sending email',e.message)
    throw new Error('error while sending email')
  }
  
}

export const sendWelcomeEmail=async(userEmail,userName)=>{
  
  const TOKEN = process.env.MAIL_TRAP_TOKEN_TWO;

  const client = new MailtrapClient({
    token: TOKEN,
  });
  const sender = {
    email: "hello@demomailtrap.co",
    name: "Mailtrap Test",
  };
  const recipients = [
    {
      email: userEmail,
    }
  ];

  try{
    client
      .send({
        from: sender,
        to: recipients,
        subject:"Welcome To Advanced Authenctication",
        html:WELCOME_PAGE.replace("{username}",userName),
        category:"Welcome"
        
      })
    }catch(e){
      throw new Error(e.message)
    }
    
          
}


export const passwordResetSuccessfullEmail=async(userEmail)=>{
  
  const TOKEN = process.env.MAIL_TRAP_TOKEN_TWO;

  const client = new MailtrapClient({
    token: TOKEN,
  });
  const sender = {
    email: "hello@demomailtrap.co",
    name: "Mailtrap Test",
  };
  const recipients = [
    {
      email: userEmail,
    }
  ];

  try{
    client
      .send({
        from: sender,
        to: recipients,
        subject:"Welcome To Advanced Authenctication",
        html:PASSWORD_RESET_SUCCESS_TEMPLATE,
        category:"Welcome"
        
      })
    }catch(e){
      throw new Error(e.message)
    }
    
          
}