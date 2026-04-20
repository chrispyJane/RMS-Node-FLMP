import { handleValidateError, handleResponseError } from '../utils/handleError.js';
import { sendResponse, sendResponseWithPaginate } from '../utils/response.js';
import * as profileService from '../services/profile.service.js';
import { editUserValidator, editPasswordValidator } from '../validators/profile.validator.js';
import { imageValidator } from '../validators/file.validator.js';
import * as userService from '../services/users.service.js';


const updateOwnInfo=async(req,res)=>{
    const {error}=editUserValidator(req.body,req.user.role);
    if (handleValidateError(error, res)) return;
    try {
        const result= await profileService.updateProfileInfo(req.body,req.user);
        sendResponse(res,result.status,result.result,result.message);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error);
    }
}
const updateOwnPassword=async(req,res)=>{
    const {error}= editPasswordValidator.validate(req.body);
    if (handleValidateError(error, res)) return;
    try {
        const result=await profileService.updatePassword(req.body,req.user);
        sendResponse(res,result.status,result.result,result.message);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error);
    }
}

const updateProfileImage=async(req,res)=>{
    const fileSchema = imageValidator("avatar");
    const { error } = fileSchema.validate({
        avatar: req.files ? req.files.avatar : undefined,
    });
    if (handleValidateError(error, res)) return;
    try {
        let avatar;
        if(req.files && req.files.avatar){
            avatar=req.files.avatar;
        }
        const result=await profileService.updateAvatar(avatar,req.user);
        sendResponse(res,result.status,result.result,result.message);
    
    } catch (error) {
        handleResponseError(res,error);
    }
}

const deleteProfileImage=async(req,res)=>{
    try {
        const result=await profileService.deleteAvatar(req.user);
        sendResponse(res,result.status,result.result,result.message);
    } catch (error) {
        handleResponseError(res,error);
    }
}
const deleteOwnAccount=async(req,res)=>{
    try {
        if(req.user.role===3){
            sendResponse(res,403,false,"Admin account cannot be delete");
        };
        const result=await profileService.deleteAccount(req.body.current_pass,req.user);
        sendResponse(res,result.status,result.result,result.message);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error);
    }
}

const getUserDetailById=async(req,res)=>{
    try {
        const id=req.params.id;
        const result=await userService.displayUserDetail(id);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error)
    }
}

export{
    updateOwnInfo,
    updateOwnPassword,
    updateProfileImage,
    deleteProfileImage,
    deleteOwnAccount,
    getUserDetailById
}