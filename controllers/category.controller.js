import { handleValidateError, handleResponseError } from '../utils/handleError.js';
import { sendResponse, sendResponseWithPaginate } from '../utils/response.js';
import * as profileService from '../services/profile.service.js';
import { editUserValidator, editPasswordValidator } from '../validators/profile.validator.js';
import { imageValidator } from '../validators/file.validator.js';
import * as categoryService from '../services/category.service.js'

const displayAllCategories=async(req,res)=>{
    try {
        const result= await categoryService.getAllCategories(req.query);
        sendResponseWithPaginate(res,result.status,result.result,result.message,result.data,result.paginate);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error);
    }
}

const displayCategoryById=async(req,res)=>{
    try {
        const id=req.params.id
        const result= await categoryService.getCategory(id);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error);
    }
}
const createCategory=async(req,res)=>{
    try {
        const body=req.body;
        if (!body || !body.name || !body.name.trim()) {
            return sendResponse(res, 400, false, "Name of category is required");
        }
        const result= await categoryService.createCategory(body.name.trim());
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error);
    }
}
const deleteCategory=async(req,res)=>{
    try {
        const id=req.params.id;
        const result= await categoryService.deleteCategory(id);
        sendResponse(res,result.status,result.result,result.message);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error);
    }
}
const updateCategory=async(req,res)=>{
    try {
        const body=req.body;
        if (!body || !body.name || !body.name.trim()) {
            return sendResponse(res, 400, false, "Name of category is required");
        }
        const name=body.name.trim();
        const id=req.params.id;
        const result= await categoryService.updateCategory(name,id);
        sendResponse(res,result.status,result.result,result.message);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error);
    }
}



export {
    displayAllCategories,
    displayCategoryById,
    deleteCategory,
    updateCategory,
    createCategory
}


