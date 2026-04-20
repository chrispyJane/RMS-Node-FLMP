import { handleValidateError, handleResponseError } from '../utils/handleError.js';
import { sendResponse, sendResponseWithPaginate } from '../utils/response.js';
import {
    jobStatusValidator,
    jobValidator
} from '../validators/post.validator.js'
import { imageValidator } from '../validators/file.validator.js';
import * as jobService from '../services/jobs.service.js';

const createJob=async(req,res)=>{
    const { error } = jobValidator.validate(req.body);
    if (handleValidateError(error, res)) return;
    try {
        const result=await jobService.createJob(req.user,req.body);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res,error);
        
    }
}
const displayAllJob=async(req,res)=>{
    try {
        const userId = req.user.id;
        const result=await jobService.getAllJob(req.query,userId);
        sendResponseWithPaginate(res,result.status,result.result,result.message,result.data,result.paginate);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error)
        
    }
}

const displayAllJobPublic=async(req,res)=>{
    try {
        const result=await jobService.getAllJob(req.query,null);
        sendResponseWithPaginate(res,result.status,result.result,result.message,result.data,result.paginate);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error)
        
    }
}
const displayJobDetailPublic=async(req,res)=>{
    try {
        const id=req.params.id;
        const result=await jobService.getJobById(id);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error)
    }
}
const displayJobDetail=async(req,res)=>{
    try {
        const id=req.params.id;
        const userId = req.user.id;
        const result=await jobService.getJobById(id,userId);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error)
    }
}
const deleteJob=async(req,res)=>{
    try {
        const id=req.params.id;
        const result=await jobService.deleteJob(id);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res,error);
        
    }
}
const updateJob=async(req,res)=>{
    const { error } = jobValidator.validate(req.body);
    if (handleValidateError(error, res)) return;
    try {
        const id=req.params.id;
        const result=await jobService.editJob(req.body,id);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res,error);
        
    }
}
const updateJobStatus=async(req,res)=>{
    const { error } = jobStatusValidator.validate(req.body);
    if (handleValidateError(error, res)) return;
    try {
        const jobId = req.params.id;
        const { status } = req.body;
        const result=await jobService.editJobStatus(status,jobId);
        sendResponse(res,result.status,result.result,result.message);
    } catch (error) {
        handleResponseError(res,error);
        
    }
}
const updateJobThumbnail=async(req,res)=>{
    const fileSchema = imageValidator("thumbnail");
    const { error } = fileSchema.validate({
        thumbnail: req.files ? req.files.thumbnail : undefined,
    });
    if (handleValidateError(error, res)) return;
    try {
        let thumbnail;
        if(req.files && req.files.thumbnail){
            thumbnail=req.files.thumbnail;
        }
        const jobId=req.params.id;
        const result=await jobService.editJobThumbnail(thumbnail,jobId);
        sendResponse(res,result.status,result.result,result.message);   
    } catch (error) {
        handleResponseError(res,error);
    }
}
const deleteJobThumbnail=async(req,res)=>{
    try {
        const jobId=req.params.id;
        const result=await jobService.deleteJobThumbnail(jobId);
        sendResponse(res,result.status,result.result,result.message);
    } catch (error) {
        handleResponseError(res,error);
    }
}


export {
    displayAllJob,
    displayAllJobPublic,
    displayJobDetailPublic,
    displayJobDetail,
    updateJob,
    deleteJob,
    createJob,
    updateJobStatus,
    updateJobThumbnail,
    deleteJobThumbnail
}