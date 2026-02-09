import {User} from '../models/User.js'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import {generateVerificationCode} from '../Utils/generateVerificationCode.js' 
import {generateTokenAndSetCookie} from '../Utils/generateTokenAndSetCookie.js'
import {sendEmail,sendWelcomeEmail,passwordResetSuccessfullEmail} from '../mailtrap/mailtrap-config.js'

export const signup=async(req,res)=>{
  const {email,password,name}=req.body
  try{
    if(!email || !password || !name){
      throw new Error("All fields are required")
    }
    const isExisting=await User.findOne({email})
    if(isExisting){
      return res.status(400).json({success:false,message:'User already Exists'})
    }
    const hashedPassword=await bcrypt.hash(password,10)
    const verificationToken=generateVerificationCode()
    const user=new User({
      email,
      password:hashedPassword,
      name,
      verificationToken,
      verificationTokenExpiresAt:Date.now()+24*60*60*1000
    })
    await user.save()

    //generateTokenAndSetCookie(res,user._id)

    //await sendVerificationEmail(user.email,verificationToken)
    
    await sendEmail(user.email,user.verificationToken)

    return res.status(201).json({
      success:true,
      message:'user created successfully',
      user:{
        ...user._doc,
        password:undefined
      }
    })
  }catch(e){
    res.status(400).json({success:false,message:e.message})
  }
} 
export const login=async(req,res)=>{
  const {email,password}=req.body
  try{
    const user=await User.findOne({email})
    if(!user){
      return res.status(400).json({success:false,message:'user not available'})
    }
    const isPasswordValid=await bcrypt.compare(password,user.password)
    if(!isPasswordValid){
       return res.status(400).json({success:false,message:'Invalid Credentials'})
    }
    generateTokenAndSetCookie(res,user._id)
    user.lastLogin=new Date()
    await user.save()
    console.log('cookies from login-auth',req)
    return res.status(200).json({
      success:true,
      message:'Logged in successfully',
      user:{
        ...user._doc,
        password:undefined
      }
    })
  }catch(e){
    console.log(e)
    res.status(400).json({success:false,message:e.message})
  }
} 
export const logout=async(req,res)=>{
  try{
    res.clearCookie('token')
    res.status(200).json({success:true,message:"logged out successfully"})
  }catch(e){
    res.status(400).json({success:false,message:"failed to logout"})
  }
} 

export const verifyEmail=async(req,res)=>{
  const {verificationCode}=req.body
  try{
    const user=await User.findOne({
      verificationToken:verificationCode,
      verificationTokenExpiresAt:{$gt:Date.now()}
    })
    if(!user){
      return res.status(400).json({success:false,message:'invalid or expired verification code'})
    }
    console.log('this is user',user)
    user.isVerified=true
    user.verificationToken=undefined
    user.verificationTokenExpiresAt=undefined
    await user.save()
    await sendWelcomeEmail(user.email,user.name)
    return res.status(200).json({success:true,message:'Verification Successful'})

  }catch(e){
    res.status(400).json({success:false,message:e.message})
  }

}

export const forgotPassword=async(req,res)=>{
  const {email}=req.body
  try{
    const user=await User.findOne({email})
    if(!user){
      return res.status(404).json({success:false,message:'user does not exist'})
    }
    const userId=user._id
    const token=jwt.sign({userId},process.env.JWT_SECRET,{expiresIn:'15m'})
    user.resetPasswordToken=token
    user.resetPasswordExpiresAt=Date.now()+15*60*1000
    await user.save()
    return res.status(200).json({success:true,message:'reset password token sent successfully',token})
  }catch(e){
    res.status(500).json({success:false,message:e.message})
  }
} 

export const resetPassword=async(req,res)=>{
  try{
    const token=req.params.token
    const verification=jwt.verify(token,process.env.JWT_SECRET)
    if(!verification){
      return res.status(400).json({success:false,message:'Invalid Token'})
    }
    const decoded=jwt.decode(token)
    const userId=decoded.userId
    const user=await User.findById(userId)
    if(token!==user.resetPasswordToken && user.resetPasswordExpiresAt<Date.now()){
      return res.status(400).json({success:false,message:'token expired'})
    }
    const {newPassword}=req.body
    const hashedNewPassword=await bcrypt.hash(newPassword,10)
    user.password=hashedNewPassword
    user.resetPasswordExpiresAt=undefined
    user.resetPasswordToken=undefined
    await passwordResetSuccessfullEmail(user.email)
    await user.save()
    return res.status(200).json({success:true,message:'password changed successfully',user:{...user._doc,password:undefined}})
  }catch(e){
    res.status(500).json({success:false,message:e.message})
  }

}

export const check=async(req,res)=>{
  const userId=req.userId
  try{
    const user=await User.findById(userId)
    if(!user) return res.status(401).json({success:false,message:'user not found'})
    return res.status(200).json({success:true,message:'user found',user:{...user._doc,password:undefined}})
  }catch(e){
    console.log('error in check auth',e)
    res.status(400).json({success:false,message:e.message})
  }
 
}