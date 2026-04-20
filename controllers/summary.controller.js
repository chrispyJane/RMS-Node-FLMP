import {
  handleValidateError,
  handleResponseError,
} from "../utils/handleError.js";
import { sendResponse, sendResponseWithPaginate } from "../utils/response.js";
import * as summaryService from "../services/summary.service.js";

const getClientSummary=async(req,res)=>{
    try {
        const result = await summaryService.summaryDataClient(req.user.id);
        sendResponse(res,result.status,result.result,result.message,result.data);
      } catch (error) {
        handleResponseError(res, error);
        console.log(error);
    }
}
const getFreelancerSummary=async(req,res)=>{
    try {
        const result = await summaryService.summaryDataFreelancer(req.user.id);
        sendResponse(res,result.status,result.result,result.message,result.data);
      } catch (error) {
        handleResponseError(res, error);
        console.log(error);
    }
}
const getAdminSummary=async(req,res)=>{
    try {
        const result = await summaryService.summaryDataAdmin(req.user.id);
        sendResponse(res,result.status,result.result,result.message,result.data);
      } catch (error) {
        handleResponseError(res, error);
        console.log(error);
    }
}
const getClientWorkHistory=async(req,res)=>{
  try {
    const id=req.params.id;
    const result = await summaryService.workHistoryClient(req.user,id);
    sendResponse(res,result.status,result.result,result.message,result.data);
  } catch (error) {
    handleResponseError(res, error);
    console.log(error);
  }
}

export{
    getClientSummary,
    getFreelancerSummary,
    getAdminSummary,
    getClientWorkHistory
}