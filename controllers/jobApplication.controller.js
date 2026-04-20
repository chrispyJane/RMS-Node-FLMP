import { handleValidateError, handleResponseError } from '../utils/handleError.js';
import { sendResponse, sendResponseWithPaginate } from '../utils/response.js';
import {
    jobStatusValidator,
    jobValidator,
    applyJobValidator
} from '../validators/post.validator.js'
import { imageValidator , fileValidator } from '../validators/file.validator.js';
import * as jobService from '../services/jobs.service.js';
import * as applicationService from '../services/jobApplication.service.js'

const postApplyJob=async(req,res)=>{
    const{error:messageError}=applyJobValidator.validate(req.body);
    if (handleValidateError(messageError, res)) return;

    const fileSchema = fileValidator("attachment");
    const { error :fileError} = fileSchema.validate({
        attachment: req.files ? req.files.attachment : undefined,
    });
    if (handleValidateError(fileError, res)) return;
    try {
        let attachment;
        if(req.files && req.files.attachment){
            attachment=req.files.attachment;
        }
        const jobId=req.params.id;
        const result=await applicationService.postApplyJob(req.user,jobId,req.body.message,attachment);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error);
    }
}

const approveApplication=async(req,res)=>{
    try {
        const applicationId=req.params.id;
        const result=await applicationService.approvedApplication(req.user,applicationId);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error);
    }
}
const rejectApplication=async(req,res)=>{
    try {
        const applicationId=req.params.id;
        const result=await applicationService.rejectedApplication(req.user,applicationId);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error);
    }
}
const displayAllOwnApplication=async(req,res)=>{
    try {
        console.log("hi")
        const result= await applicationService.getAllOwnApplication(req.user,req.query);
        sendResponseWithPaginate(res,result.status,result.result,result.message,result.data,result.paginate);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error);
    }
}
const displayAllJobApplication=async(req,res)=>{
    try {
        const jobId=req.params.id;
        const result= await applicationService.getAllJobApplications(jobId,req.query);
        sendResponseWithPaginate(res,result.status,result.result,result.message,result.data,result.paginate);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error);
    }
}

const displayDetailApplication=async(req,res)=>{
    try {
        const appId=req.params.id;
        const result= await applicationService.getDetailApplication(req.user,appId);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error);
    }
}


export{
    postApplyJob,
    approveApplication,
    rejectApplication,
    displayAllOwnApplication,
    displayAllJobApplication,
    displayDetailApplication
}