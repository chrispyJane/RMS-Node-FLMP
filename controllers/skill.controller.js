import { handleValidateError, handleResponseError } from '../utils/handleError.js';
import { sendResponse, sendResponseWithPaginate } from '../utils/response.js';
import * as profileService from '../services/profile.service.js';
import { editUserValidator, editPasswordValidator } from '../validators/profile.validator.js';
import { imageValidator } from '../validators/file.validator.js';
import * as userService from '../services/users.service.js';
import * as skillService from '../services/skill.service.js'

const displayAllSKills=async(req,res)=>{
    try {
        const result= await skillService.getAllSkills(req.query);
        sendResponseWithPaginate(res,result.status,result.result,result.message,result.data,result.paginate);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error);
    }
}

const displaySkillById=async(req,res)=>{
    try {
        const id=req.params.id
        const result= await skillService.getSkill(id);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error);
    }
}
const createSkill=async(req,res)=>{
    try {
        const body=req.body;
        if (!body || !body.name || !body.name.trim()) {
            return sendResponse(res, 400, false, "Name of skill is required");
        }
        const result= await skillService.createSkill(body.name.trim());
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error);
    }
}
const deleteSkill=async(req,res)=>{
    try {
        const id=req.params.id;
        const result= await skillService.deleteSkill(id);
        sendResponse(res,result.status,result.result,result.message);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error);
    }
}
const updateSkill=async(req,res)=>{
    try {
        const body=req.body;
        if (!body || !body.name || !body.name.trim()) {
            return sendResponse(res, 400, false, "Name of skill is required");
        }
        const name=body.name.trim();
        const id=req.params.id;
        const result= await skillService.updateSkill(name,id);
        sendResponse(res,result.status,result.result,result.message);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error);
    }
}

const addOwnSkill=async(req,res)=>{
    try {
        const body=req.body;
        if (!body || !body.skill_id) {
            return sendResponse(res, 400, false, "Skill ID is required");
        }
        const result= await skillService.addOwnSkill(req.user,body.skill_id);
        sendResponse(res,result.status,result.result,result.message,result.data);
    } catch (error) {
        handleResponseError(res, error);
        console.log(error);
    }
}
const deleteOwnSkill=async(req,res)=>{
    try {
        const id=req.params.id;
        const result= await skillService.deleteOwnSkill(req.user,id);
        sendResponse(res,result.status,result.result,result.message);
    } catch (error) {
        handleResponseError(res, error);
    }
}

export {
    displayAllSKills,
    displaySkillById,
    createSkill,
    deleteSkill,
    updateSkill,
    addOwnSkill,
    deleteOwnSkill
}


