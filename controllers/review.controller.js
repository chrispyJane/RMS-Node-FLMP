import { handleValidateError, handleResponseError } from '../utils/handleError.js';
import { sendResponse, sendResponseWithPaginate } from '../utils/response.js';
import {
    addReviewValidator
} from '../validators/profile.validator.js'
import { imageValidator } from '../validators/file.validator.js';
import * as reviewService from '../services/review.service.js';


const createReview = async (req, res) => {
    const { error } = addReviewValidator.validate(req.body);
    if (handleValidateError(error, res)) return;
    try {
        const result = await reviewService.createReview(req.user, req.body);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error)
    }
};
const getAllOwnReview=async(req,res)=>{
    try {
        const result = await reviewService.getAllReview(req.user.id,req.query);
        sendResponseWithPaginate(res,result.status,result.result,result.message,result.data,result.paginate);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error)
    }
}
const getAllFreelancerReview=async(req,res)=>{
    try {
        const id=req.params.id;
        const result = await reviewService.getAllReview(id,req.query);
        sendResponseWithPaginate(res,result.status,result.result,result.message,result.data,result.paginate);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error)
    }
}
const getClientReview=async(req,res)=>{
    try {
        const result = await reviewService.getClientReview(req.user.id,req.query);
        sendResponseWithPaginate(res,result.status,result.result,result.message,result.data,result.paginate);
    } catch (error) {
        handleResponseError(res,error);
        console.log(error)
    }
}

export{
    createReview,
    getAllOwnReview,
    getClientReview,
    getAllFreelancerReview
};

