import { handleValidateError, handleResponseError } from '../utils/handleError.js';
import { sendResponse, sendResponseWithPaginate } from '../utils/response.js';
import * as notiService from '../services/notification.service.js';

const displayAllNotification=async(req,res)=>{
    try {
        const result= await notiService.getAllNotification(req.user,req.query);
        sendResponseWithPaginate(res,result.status,result.result,result.message,result.data,result.paginate);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error)
    }
}

const displayNotification=async(req,res)=>{
    try {
        const id=req.params.id;
        const result= await notiService.getNotiById(req.user,id);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error)
    }
}

const markAllNotiAsRead=async(req,res)=>{
    try {
        const result= await notiService.markAllNotiAsRead(req.user);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error)
    }
}

const markNotiAsRead=async(req,res)=>{
    try {
        const id=req.params.id;
        const result= await notiService.markNotiAsRead(req.user,id);
        sendResponse(res,result.status,result.result,result.message);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error)
    }
}

const markNotiAsUnRead=async(req,res)=>{
    try {
        const id=req.params.id;
        const result= await notiService.markNotiAsUnRead(req.user,id);
        sendResponse(res,result.status,result.result,result.message);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error)
    }
}

const deleteNotification=async(req,res)=>{
    try {
        const id=req.params.id;
        const result= await notiService.deleteNotification(req.user,id);
        sendResponse(res,result.status,result.result,result.message);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error)
    }
}


export{
    displayAllNotification,
    displayNotification,
    markAllNotiAsRead,
    markNotiAsRead,
    markNotiAsUnRead,
    deleteNotification
}