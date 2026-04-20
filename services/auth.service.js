import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import moment from 'moment';
import * as userQuery from '../models/user.model.js';
import sendEmail from '../utils/sendEmail.js';

const baseUpload=`${process.env.HOST}uploads/`
const defaultAvatar='defaultAvatar.jpg'
const registerUser=async(body)=>{
    const {fullName,email,password,role}=body;
    const existingUser=await userQuery.getUserByEmail(email);
    if(existingUser.length!==0) {
        return { status: 409, result: false, message: 'Email already registered' };
    }
    const salt = await bcrypt.genSalt();
    const hashPassword = await bcrypt.hash(password, salt);
    
    const user=await userQuery.createUser([fullName,email,hashPassword,role,defaultAvatar]);
    const userId=user.insertId;
    if(role==1){
        await userQuery.createClientProfile([userId,body.company_name,body.location])
    }
    else{
        await userQuery.createFreelancerProfile([userId]);
    }
    return {
        status: 201,
        result: true,
        message: 'User registered successfully',
        data:{ 
            id: userId, 
            fullName, 
            email, 
            role: role == 1 ? 'client' : 'freelancer' 
        }
    }
}

const loginUser=async(body)=>{
    const {email,password,rememberMe}=body;
    const user= await userQuery.getUserByEmail(email);
    if(user.length===0){
        return { status: 404, result: false, message: 'User Not found' };
    }
    const validPassword = await bcrypt.compare(password, user[0].password);
    if (!validPassword) {
        return { status: 401, result: false, message: 'Invalid password' };
    }
    const tokenExpiration = rememberMe ? 30 * 24 * 60 * 60 : 24 * 60 * 60;

    const token = jwt.sign(
        { id: user[0].id, role: user[0].role, email: user[0].email },
        process.env.JWT_SECRET,
        { expiresIn: tokenExpiration }
    );
    const expiredAt = moment().add(tokenExpiration, 'seconds').format('YYYY-MM-DD HH:mm:ss');
    await userQuery.insertToken([user[0].id,token,expiredAt])
    return{
        status: 200,
        result: true,
        message: 'Login successfully',
        data:{
            user: {
                id: user[0].id,
                full_name: user[0].full_name,
                email: user[0].email,
                avatar: baseUpload+user[0].avatar,
                role: user[0].role,
                created_at : user[0].created_at,
                updated_at : user[0].updated_at
            },
            jwtToken: token,
            expired_at:expiredAt
        }
    }
}

const forgetPassword=async(body)=>{
    const {email}=body;
    const user=await userQuery.getUserByEmail(email);
    if(user.length===0){
        return { status: 404, result: false, message: 'Email Not found' };
    }
    const otp = Math.floor(100000 + Math.random() * 900000);
    const expirationTime = moment()
      .add(10, "minutes")
      .format("YYYY-MM-DD HH:mm:ss");
    
    await userQuery.createOTP([email,otp,1,expirationTime]);
    await sendEmail(email,otp);
    return { status: 200, result: true, message: 'OTP sent to your email' };
}

const verifyOTP=async(body)=>{
    const {email,otp}=body;
    const user=await userQuery.getUserByEmail(email);
    if(user.length===0){
        return { status: 404, result: false, message: 'Email Not found' };
    }
    const existingOTP= await userQuery.getOTP([email,otp]);
    if(existingOTP.length===0){
        return { status: 400, result: false, message: 'Invalid OTP' };
    }

    const now = moment(); 
    const expiredAt = moment(existingOTP[0].expired_at);
    if (expiredAt.isBefore(now)) {
        return { status: 400, result: false, message: 'OTP expired' };
    }

    await userQuery.verifyOTP(existingOTP[0].id);
    
    return { status: 200, result: true, message: 'OTP code verified successfully' };
}

const resetPassword=async(body)=>{
    const {email,otp,newPassword}=body;
    const user=await userQuery.getUserByEmail(email);
    if(user.length===0){
        return { status: 404, result: false, message: 'Email Not found' };
    }
    const existingOTP= await userQuery.getOTP([email,otp]);
    if(existingOTP.length===0){
        return { status: 400, result: false, message: 'Invalid OTP' };
    }
    if(existingOTP[0].otp_verified!==2){
        return { status: 400, result: false, message: 'OTP not verified' }
    }

    const isSameAsOldPassword = await bcrypt.compare(
      newPassword,
      user[0].password
    );
    if(isSameAsOldPassword){
        return { status: 400, result: false, message: 'New password cannot be the same as the old password.' }
    }

    const salt = await bcrypt.genSalt();
    const hashPassword = await bcrypt.hash(newPassword, salt);

    await userQuery.resetPassword(existingOTP[0].id,user[0].id,hashPassword);
    return { status: 200, result: true, message: 'Password reset successfully' };
}

const logoutUser=async(userId,token)=>{
    const result=await userQuery.deleteToken([userId,token]);
    if(!result|| result.affectedRows === 0){
        return { status: 400, result: false, message: "Logout Failed" };
    }
    return { status: 200, result: true, message: "Logout successful" };
}
const getMe=async(userId)=>{
    const myInfo=await userQuery.getUserById(userId);
    const result=myInfo[0];
    let role="";
    let roleInfo=[];
    if(result.role==1){
        role="client";
        const roleData=await userQuery.getClientByUserId(userId);
        const c=roleData[0];
        if(c){
            roleInfo=c;
        }
    }else if(result.role==2){
        role="freelancer";
        const roleData=await userQuery.getFreelancerByUserId(userId);
        const f=roleData[0];
        if(f){
            roleInfo = {
                freelancer_id: f.freelancer_id,
                name: f.freelancer_name,
                portfolio_link: f.link,
                skills: roleData
                    .filter(r => r.skill_id !== null)
                    .map(r => ({
                        id: r.ownSkill_id,
                        skill_id:r.skill_id,
                        name: r.skill_name
                    })),
                rating : f.rating,
                rating_updated_at : f.rating_updated_at
            };
        }

    }else{
        role="admin";
    }

    const data={
        id: result.id,
        fullName: result.full_name,
        email:result.email,
        bio:result.bio,
        avatar:baseUpload+result.avatar,
        role: role,
        roleInfo:roleInfo,
        phone:result.phone,
        social_media:{
            telegram_link:result.telegram_link,
            facebook_link:result.facebook_link,
            instagram_link:result.instagram_link,
            linkedin_link:result.linkedin_link,
            twitter_link:result.twitter_link
        },
        created_at:result.created_at,
        updated_at:result.updated_at
    }
    return { status: 200, result: true, message: "Get Personal Info successfully",data:data };
}


export{registerUser,loginUser,forgetPassword,verifyOTP,resetPassword,logoutUser,getMe}
