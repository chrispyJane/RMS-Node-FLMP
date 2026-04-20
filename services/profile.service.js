import * as userQuery from '../models/user.model.js';
import bcrypt from 'bcrypt';
import fs from 'fs';

const defaultAvatar='defaultAvatar.jpg';
const updateProfileInfo=async(body,user)=>{
    const {full_name,email,phone,bio,telegram_link,facebook_link,instagram_link,linkedin_link,twitter_link}=body;
    let{company_name,location,portfolio_link}=body;
    const existingEmail= await userQuery.getUserByEmail(email);

    if(existingEmail.length!==0 &&existingEmail[0].id!==user.id){
        return { status: 409, result: false, message: 'Email already in used' };
    }
    const existingPhone =await userQuery.getUserByPhone(phone);
    if(existingPhone.length!==0 &&existingPhone[0].id!==user.id){
        return { status: 409, result: false, message: 'Phone number already in used' };
    }
    await userQuery.updateUserInfo([full_name,email,phone,bio,telegram_link,facebook_link,instagram_link,linkedin_link,twitter_link,user.id]);
    if(user.role==1){
        await userQuery.updateClientProfile([company_name,location,user.id])
    }else if(user.role==2){
        if(portfolio_link){
            await userQuery.updateFreelancerProfile([portfolio_link,user.id])
        }
    }
    return { status: 200, result: true, message: 'Update user info successfully!' };;
}

const updatePassword=async(body,user)=>{
    const {old_pass,new_pass}=body;
    const dataUser=await userQuery.getUserById(user.id);

    if(dataUser.length===0){
        return { status: 404, result: false, message: 'User not found' };
    }
    const oldHashedPass = dataUser[0].password;
    const isMatch = await bcrypt.compare(old_pass, oldHashedPass);
    if (!isMatch){
        return { status: 401, result: false, message: 'Old password is incorrect.' };
    }
    const isSamePassword=await bcrypt.compare(new_pass,oldHashedPass);
    if(isSamePassword){
        return { status: 400, result: false, message: 'New password can not be the same as Old password' };
    }
    const salt = await bcrypt.genSalt();
    const newHashedPass = await bcrypt.hash(new_pass, salt);
    await userQuery.updatePassword([newHashedPass,user.id]);
    return { status: 200, result: true, message: 'Update Password successfully!' };;
}
const updateAvatar=async(avatar,user)=>{
    const dataUser=await userQuery.getUserById(user.id);
    const oldAvatar=dataUser[0].avatar;
    let file;
    const path='./public/uploads/';
    if(!avatar){
        file=oldAvatar;
    }else{
        const uploadFileName=Date.now() + avatar.name;
        let uploadPath=path+uploadFileName;
        avatar.mv(uploadPath, (err) => {
            if (err) {
                console.log(err);
            }
            if (oldAvatar && oldAvatar !== defaultAvatar && fs.existsSync(path+oldAvatar)) {
                fs.unlinkSync(path + oldAvatar); 
            }
        });
        file = uploadFileName;
    }
    await userQuery.updateUserImage([file,user.id]);
    return { status: 200, result: true, message: 'Update Profile successfully!' };;
}
const deleteAvatar=async(user)=>{
    const dataUser=await userQuery.getUserById(user.id);
    const oldAvatar=dataUser[0].avatar;
    const path='./public/uploads/';
    if (oldAvatar && oldAvatar !== defaultAvatar && fs.existsSync(path+oldAvatar)) {
        fs.unlinkSync(path + oldAvatar); //remove old img 
    }
    if(oldAvatar==defaultAvatar){
        return { status: 400, result: false, message: "You don't have Profile to delete" };;
    }
    await userQuery.updateUserImage([defaultAvatar,user.id]);
    return { status: 200, result: true, message: 'Delete Profile successfully!' };;
}

const deleteAccount=async(password,user)=>{
    const dataUser=await userQuery.getUserById(user.id);
    
    if(dataUser.length===0){
        return { status: 404, result: false, message: 'User not found to delete' };
    }
    const userPassword = dataUser[0].password;
    const isMatch = await bcrypt.compare(password, userPassword);
    if(!isMatch){
        return { status: 401, result: false, message: 'Password is incorrect.' };
    }
    const oldAvatar=dataUser[0].avatar;
    const path='./public/uploads/';

    await userQuery.deleteUser(user.id);
    if (oldAvatar && oldAvatar !== defaultAvatar && fs.existsSync(path+oldAvatar)) {
        fs.unlinkSync(path + oldAvatar); //remove old img 
    }
    return { status: 200, result: true, message: 'Delete Account successfully!' };;
}

export{
    updateProfileInfo,
    updatePassword,
    updateAvatar,
    deleteAvatar,
    deleteAccount
}