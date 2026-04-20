import { handleValidateError, handleResponseError } from '../utils/handleError.js';
import { sendResponse, sendResponseWithPaginate } from '../utils/response.js';
import { 
  signInValidator, 
  signUpValidator, 
  verifyOtpValidator, 
  resetPassValidator, 
  forgotPassValidator 
} from '../validators/auth.validator.js';
import * as authService from '../services/auth.service.js';




const register=async(req,res)=>{
    const { error } = signUpValidator(req.body);
    if (handleValidateError(error, res)) return;
    try {
        const result = await authService.registerUser(req.body);
        sendResponse(res, result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error)
    }
}

const login=async(req,res)=>{
    const { error } = signInValidator.validate(req.body);
    if (handleValidateError(error, res)) return;
    try {
        const result = await authService.loginUser(req.body);
        sendResponse(res, result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error);
    }
}
const forgetPassword=async(req,res)=>{
    const {error}=forgotPassValidator.validate(req.body);
    if (handleValidateError(error, res)) return;
    try {
        const result = await authService.forgetPassword(req.body);
        sendResponse(res, result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res, error);
    }
}
const verifyOTP=async(req,res)=>{
    const{error}=verifyOtpValidator.validate(req.body);
    if (handleValidateError(error, res)) return;
    try {
        const result = await authService.verifyOTP(req.body);
        sendResponse(res, result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res, error);
    }
}
const resetPassword=async(req, res)=> {
    const{error}=resetPassValidator.validate(req.body);
    if (handleValidateError(error, res)) return;
    try {
        const result = await authService.resetPassword(req.body);
        sendResponse(res, result.status,result.result,result.message,result.data);
    } catch (err) {
        handleResponseError(res, err);
        console.log(err)
    }
}

const getMe=async(req,res)=>{
    try {
        const result=await authService.getMe(req.user.id);
        sendResponse(res, result.status,result.result,result.message,result.data);
    } catch (error) {
        console.log(error);
        handleResponseError(res, error);
    }
}
const logout=async(req,res)=>{
    try {
        const token = req.headers.authorization.split(" ")[1];
        // console.log(req.user.id,token)
        const result = await authService.logoutUser(req.user.id,token);
        sendResponse(res, result.status,result.result,result.message);
    } catch (error) {
        handleResponseError(res, error);
    }
}

export{ register, login,forgetPassword,verifyOTP, resetPassword ,getMe,logout};
