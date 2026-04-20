import { handleValidateError, handleResponseError } from '../utils/handleError.js';
import { sendResponse, sendResponseWithPaginate } from '../utils/response.js';
import {
    ServiceValidator
} from '../validators/post.validator.js'
import { imageValidator } from '../validators/file.validator.js';
import * as serviceService from '../services/services.service.js';

const createService=async(req,res)=>{
    const { error } = ServiceValidator.validate(req.body);
    if (handleValidateError(error, res)) return;
    try {
        const result=await serviceService.createService(req.user,req.body);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error)
    }
}
const deleteService=async(req,res)=>{
    try {
        const id=req.params.id;
        const result=await serviceService.deleteService(id);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error)
    }
}
const updateService=async(req,res)=>{
    const { error } = ServiceValidator.validate(req.body);
    if (handleValidateError(error, res)) return;
    try {
        const id=req.params.id;
        const result=await serviceService.editService(req.body,id);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error)
    }
}
const updateServiceThumbnail=async(req,res)=>{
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
        const serviceId=req.params.id;
        const result=await serviceService.editServiceThumbnail(thumbnail,serviceId);
        sendResponse(res,result.status,result.result,result.message);   
    } catch (error) {
        handleResponseError(res,error);
        console.log(error);
    }
}

const deleteServiceThumbnail=async(req,res)=>{
    try {
        const serviceId=req.params.id;
        const result=await serviceService.deleteServiceThumbnail(serviceId);
        sendResponse(res,result.status,result.result,result.message);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error)
    }
}
const displayAllServices=async(req,res)=>{
    try {
        const result=await serviceService.getAllService(req.query);
        sendResponseWithPaginate(res,result.status,result.result,result.message,result.data,result.paginate);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error)
        
    }
}
const displayServiceDetail=async(req,res)=>{
    try {
        const id=req.params.id;
        const result=await serviceService.getServiceById(id);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error)
    }
}
const summaryData=async(req,res)=>{
    
}

export{
    createService,
    deleteService,
    updateService,
    updateServiceThumbnail,
    deleteServiceThumbnail,
    displayAllServices,
    displayServiceDetail
}