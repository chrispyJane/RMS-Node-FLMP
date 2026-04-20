import * as jobQuery from '../models/jobs.model.js';
import * as applicationQuery from '../models/applications.model.js';
import * as notiQuery from '../models/notification.model.js';
import {notificationTemplates} from '../utils/notificationTemplate.js';
import { pagination } from "../utils/pagination.js";

const baseUpload=`${process.env.HOST}uploads/`;
const baseAttachment=`${process.env.HOST}uploads/applications/`;
const uploadDir="./public/uploads/applications/";

const postApplyJob=async(user,job_id,message,attachment)=>{
    const existJob=await jobQuery.getJobById(job_id);
    if(existJob.length===0){
        return { status: 404, result: false, message: `Job id ${job_id} is not found!`}
    }
    const job=existJob[0];
    if(job.status!==1){
        return { status: 400, result: false, message: `Job id ${job_id} is not open for applications!`}
    }

    const existApplication=await applicationQuery.getApplicationByFreelancerAndJob([user.id,job_id]);
    if(existApplication.length!==0){
        return { status: 409, result: false, message: `You are already applied on this job`}
    }

    let attachmentFileName = null;
    if (attachment) {
        attachmentFileName = Date.now()+attachment.name;
        const uploadPath = uploadDir+attachmentFileName;
        attachment.mv(uploadPath, (err) => {
            if (err) {
                console.log(err);
            }
        });
    }
    const applyJob=await applicationQuery.createApplication([job_id,user.id,message,attachmentFileName,1]);

    const noti=notificationTemplates.newProposal(job.client_id,job_id);
    await notiQuery.createNotification([noti.user_id, noti.title, noti.message, noti.type, noti.target_type, noti.target_id, noti.is_read]);

    return { status: 201, result: true, message: 'Applied for job successfully!', 
        data:{
            id: applyJob.insertId
        }
    };
}

const approvedApplication=async(user,appId)=>{
    const existAppJob=await applicationQuery.getApplicationById(appId);
    if(existAppJob.length===0){
        return { status: 404, result: false, message: `Job application id ${appId} is not found!`}
    }
    const application=existAppJob[0];
    const job=await jobQuery.getJobById(application.job_id);
    if(job[0].client_id!==user.id){
        return { status: 403, result: false, message: `You are not allow to approve the application that is not your own job's post`}
    }
    if(application.status!==1){
        return { status: 400, result: false, message: `This Application's already Approved/Rejected !`}
    }
    await applicationQuery.updateStatusApplication([2,appId]);

    const noti=notificationTemplates.proposalAccepted(application.freelancer_id,appId);
    await notiQuery.createNotification([noti.user_id, noti.title, noti.message, noti.type, noti.target_type, noti.target_id, noti.is_read]);

    return { status: 200, result: true, message: 'The application has been approved successfully!'};
}

const rejectedApplication=async(user,appId)=>{
    const existAppJob=await applicationQuery.getApplicationById(appId);
    if(existAppJob.length===0){
        return { status: 404, result: false, message: `Job application id ${appId} is not found!`}
    }
    const application=existAppJob[0];
    const job=await jobQuery.getJobById(application.job_id);
    if(job[0].client_id!==user.id){
        return { status: 403, result: false, message: `You are not allow to approve the application that is not your own job's post`}
    }
    if(application.status!==1){
        return { status: 400, result: false, message: `This Application's already Approved/Rejected !`}
    }

    await applicationQuery.updateStatusApplication([3,appId]);

    const noti=notificationTemplates.proposalRejected(application.freelancer_id,appId);
    await notiQuery.createNotification([noti.user_id, noti.title, noti.message, noti.type, noti.target_type, noti.target_id, noti.is_read]);

    return { status: 200, result: true, message: 'The application has been reject successfully!'};
}

const getAllOwnApplication=async(user,query)=>{
    const userId=user.id;
    let { search="" ,status, order, page, per_page } = query;
    page = parseInt(page) || 1;
    per_page = parseInt(per_page) || 10;
    const offset = (page - 1) * per_page;

    let searchPattern = `%${search}%`;
    let whereSQL = " WHERE a.freelancer_id=? AND j.title LIKE ?";
    let params = [];
    params.push(userId,searchPattern);

    if(status){
        const statusObj = {
            pending: 1,
            approved: 2,
            rejected: 3
        };
        if (statusObj[status]) {
            whereSQL += " AND a.status = ? ";
            params.push(statusObj[status]);
        }
    }

    //sort
    const validOrder = ["ASC", "DESC"];

    order = validOrder.includes(order) ? order : "ASC";

    const sortSQL = ` ORDER BY a.created_at ${order} `;
    const applications=await applicationQuery.getAllAppForFreelancer(
        whereSQL,
        params,
        per_page,
        offset,
        sortSQL
    );
    const dataApps=[];
    for(let i=0;i<applications.length;i++){
      const app=applications[i];
      const appData={
          id:app.id,
          message: app.message,
          attachment:app.attachment,
          status:app.status===1?"pending":app.status===2?"approved":"rejected",
          job_info:{
            job_id: app.job_id,
            title:app.job_title,
            budget:app.job_budget,
            status:app.job_status===1?"open":app.status===2?"hired":"completed",
            thumbnail:app.thumbnail,
          },
          created_at:app.created_at,
          updated_at:app.updated_at
      }
      dataApps.push(appData);
    }
    
    // Query total count
    const count = await applicationQuery.countAppForFreelancer(whereSQL, params);
    const totalItems = count[0].total;
    const paginated = await pagination(page, per_page, totalItems);
    return {
      status: 200,
      result: true,
      message: "Get all application Successfully",
      data: dataApps,
      paginate : paginated.pagination
    };
}
const getAllJobApplications=async(jobId,query)=>{
    let { search="" ,status,sort_by, order, page, per_page } = query;
    page = parseInt(page) || 1;
    per_page = parseInt(per_page) || 10;
    const offset = (page - 1) * per_page;

    let searchPattern = `%${search}%`;
    let whereSQL = " WHERE a.job_id = ? AND u.full_name LIKE ?";
    let params = [];
    params.push(jobId,searchPattern);

    if(status){
        const statusObj = {
            pending: 1,
            approved: 2,
            rejected: 3
        };
        if (statusObj[status]) {
            whereSQL += " AND a.status = ? ";
            params.push(statusObj[status]);
        }
    }

    //sort
    const validSort = ["status", "created_at"];
    const validOrder = ["ASC", "DESC"];

    sort_by = validSort.includes(sort_by) ? sort_by : "created_at";
    order = validOrder.includes(order) ? order : "ASC";

    const sortSQL = ` ORDER BY a.${sort_by} ${order} `;

    const applications=await applicationQuery.getAllApplicationByJobId(
        whereSQL,
        params,
        per_page,
        offset,
        sortSQL
    );
    const dataApps=[];
    for(let i=0;i<applications.length;i++){
      const app=applications[i];
      const appData={
          id:app.id,
          message: app.message,
          attachment:baseAttachment+app.attachment,
          status:app.status===1?"pending":app.status===2?"approved":"rejected",
          applicant_info:{
            id: app.fl_id,
            name:app.fl_name,
            email:app.fl_email,
            phone:app.fl_phone,
            avatar:baseUpload+app.fl_profile
          },
          created_at:app.created_at,
          updated_at:app.updated_at
      }
      dataApps.push(appData);
    }
    
    // Query total count
    const count = await applicationQuery.countAppForEachjob(whereSQL, params);
    const totalItems = count[0].total;
    const paginated = await pagination(page, per_page, totalItems);
    return {
      status: 200,
      result: true,
      message: "Get all application Successfully",
      data: dataApps,
      paginate : paginated.pagination
    };
}

const getDetailApplication=async(user,appId)=>{
    const application=await applicationQuery.getDetailAppById(appId);
    if(application.length===0){
        return { status: 404, result: false, message: `Job application id ${appId} is not found!`}
    }
    const app=application[0];
    if(app.client_id!==user.id && app.freelancer_id!==user.id){
        return { status: 403, result: false, message: `You are not allow to get detail of this job appplication`}
    }
    const appData={
          id:app.id,
          message: app.message,
          attachment:baseAttachment+app.attachment,
          status:app.status===1?"pending" :app.status===2? "approved":"rejected",
          applicant_info:{
            id: app.fl_id,
            name:app.fl_name,
            email:app.fl_email,
            phone:app.fl_phone,
            avatar:baseUpload+app.fl_profile
          },
          job_id:app.job_id,
          created_at:app.created_at,
          updated_at:app.updated_at
    }
    return { status: 200, result: true, message: 'Get Deatil of the application Successfully!', data:appData };
}
export{
    postApplyJob,
    approvedApplication,
    rejectedApplication,
    getAllOwnApplication,
    getAllJobApplications,
    getDetailApplication
}