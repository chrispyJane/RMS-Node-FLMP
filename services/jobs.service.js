import * as jobQuery from '../models/jobs.model.js';
import * as categoryQuery from '../models/category.model.js';
import { pagination } from "../utils/pagination.js";

import fs from 'fs';

const baseUpload=`${process.env.HOST}uploads/`;
const dThumbnail='defaultThumbnail.jpg';
const statusMap = {
  open: 1,
  hired: 2,
  completed: 3
};

const createJob=async(user,body)=>{
    const userId=user.id;
    const {title,description,budget,deadline,tag,category}=body;
    for (const cat of category) {
        const existCate=await categoryQuery.getCategoryById(cat);
        if(existCate.length===0){
            return { status: 404, result: false, message: `Job Category id ${cat} is not found!`}
        }
    }
    const job=await jobQuery.createJob([title,description,dThumbnail,budget,deadline,tag,1,userId]);
    const jobId=job.insertId;
    for (const cat of category) {
        await jobQuery.createJobCategory([jobId, cat]);
    }
    return { status: 200, result: true, message: 'Create Job successfully!', 
        data:{
            id: jobId
        }
    };
}
const editJob=async(body,job_id)=>{
    const {title,description,budget,deadline,tag,category}=body;
    for (const cat of category) {
        const existCate=await categoryQuery.getCategoryById(cat);
        if(existCate.length===0){
            return { status: 404, result: false, message: `Job Category id ${cat} is not found!`}
        }
    }
    await jobQuery.editJob([title,description,budget,deadline,tag,job_id]);

    await jobQuery.resetJobCategory(job_id);
    for (const cat of category) {
        await jobQuery.createJobCategory([job_id, cat]);
    }

    return { status: 200, result: true, message: 'Edit Job successfully!', 
        data:{
            id: job_id
        }
    };
}
const editJobStatus=async(statusStr,job_id)=>{
    const status = statusMap[statusStr];
    if (!status) {
        return { status: 404, result: false, message: `Status is not valid `}
    }
    await jobQuery.editStatusJob([status,job_id]);
    return { status: 200, result: true, message: 'Edit Job Status successfully!'};
}
const editJobThumbnail=async(thumbnail,job_id)=>{
    const existJob=await jobQuery.getJobById(job_id);
    const oldThumbnail=existJob[0].thumbnail;
    let file;
    const path='./public/uploads/';
    if(!thumbnail){
        file=oldThumbnail;
    }else{
        const uploadFileName=Date.now() + thumbnail.name;
        let uploadPath=path+uploadFileName;
        thumbnail.mv(uploadPath, (err) => {
            if (err) {
                console.log(err);
            }
            if (oldThumbnail && oldThumbnail !== dThumbnail && fs.existsSync(path+oldThumbnail)) {
                fs.unlinkSync(path + oldThumbnail); 
            }
        });
        file = uploadFileName;
    }
    await jobQuery.editThumbnailJob([file,job_id]);
    return { status: 200, result: true, message: 'Update Job Thumbnail successfully!' };;
}
const deleteJobThumbnail=async(job_id)=>{
    const existJob=await jobQuery.getJobById(job_id);
    const oldThumbnail=existJob[0].thumbnail;
    const path='./public/uploads/';
    if (oldThumbnail && oldThumbnail !== dThumbnail && fs.existsSync(path+oldThumbnail)) {
        fs.unlinkSync(path + oldThumbnail); //remove old img 
    }
    await jobQuery.editThumbnailJob([dThumbnail,job_id]);
    return { status: 200, result: true, message: 'Delete Job thumbnail successfully!' };
}
// const getAllJobPublic=async(query)=>{
//     let { search="" , sort_by, order, page, per_page} = query;
//     let { category,budget_min,budget_max,created_by,tag,status} = query;
//     page = parseInt(page) || 1;
//     per_page = parseInt(per_page) || 10;
//     const offset = (page - 1) * per_page;

//     let searchPattern = `%${search}%`;
//     let whereSQL = " WHERE j.title LIKE ?";
//     let params = [];
//     params.push(searchPattern);

//     //-----filter : 
//     if (created_by) {
//         whereSQL += " AND j.client_id = ?";
//         params.push(created_by);
//     }
//     if (budget_min) {
//         whereSQL += " AND j.budget >= ?";
//         params.push(budget_min);
//     }

//     if (budget_max) {
//         whereSQL += " AND j.budget <= ?";
//         params.push(budget_max);
//     }

//     if (tag) {
//         whereSQL += " AND j.tag = ?";
//         params.push(tag);
//     }
//     if (status) {
//         whereSQL += " AND j.status = ?";
//         params.push(status);
//     }
//     if (category) {
//         let categoryArray = Array.isArray(category)
//             ? category
//             : category.toString().replace(/[\[\]]/g, "").split(",");

//         // convert to numbers
//         categoryArray = categoryArray.map(c => Number(c.trim()));
//         const placeholders = categoryArray.map(() => "?").join(",");
//         whereSQL += ` AND j.id IN (
//             SELECT job_id 
//             FROM job_categories 
//             WHERE categories_id IN (${placeholders})
//         )`;
//         params.push(...categoryArray);
//     }

//     //sort
//     const validSort = ["created_at", "title"];
//     const validOrder = ["ASC", "DESC"];

//     sort_by = validSort.includes(sort_by) ? sort_by : "created_at";
//     order = validOrder.includes(order) ? order : "ASC";

//     const sortSQL = ` ORDER BY ${sort_by} ${order} `;

//     // Query data
//       const rawJobs = await jobQuery.getAllJob(
//         whereSQL,
//         params,
//         per_page,
//         offset,
//         sortSQL
//       );

//       const dataJobs=[];
//       for(let i=0;i<rawJobs.length;i++){
//         const job=rawJobs[i];
//         const jobData={
//             id:job.job_id,
//             title: job.title,
//             description:job.description,
//             thumbnail:baseUpload+job.thumbnail,
//             budget:job.budget,
//             deadline:job.deadline,
//             tag: job.tag==1 ? "normal" : "urgent",
//             status: job.status==1 ? "open" : (job.status==2 ? "hired" : "completed"),
//             categories: jobCategory(job),
//             created_by:{
//                 user_id: job.user_id,
//                 client_id: job.client_id,
//                 name:job.client_name,
//                 company_name:job.company_name,
//                 avatar:baseUpload+job.avatar
//             },
//             created_at:job.created_at,
//             updated_at:job.updated_at
//         }
//         dataJobs.push(jobData);
//       }
      
    
//       // Query total count
//       const count = await jobQuery.countAllJobs(whereSQL, params);
//       const totalItems = count[0].total;
    
//       const paginated = await pagination(page, per_page, totalItems);
      
    
//       return {
//         status: 200,
//         result: true,
//         message: "Get all Job Successfully",
//         data: dataJobs,
//         paginate : paginated.pagination
//       };
// }
const getAllJob=async(query,userId=null)=>{
    let { search="" , sort_by, order, page, per_page} = query;
    let { category,budget_min,budget_max,created_by,tag,status} = query;
    page = parseInt(page) || 1;
    per_page = parseInt(per_page) || 10;
    const offset = (page - 1) * per_page;

    let searchPattern = `%${search}%`;
    let whereSQL = " WHERE j.title LIKE ?";
    let params = [];
    params.push(searchPattern);

    //-----filter : 
    if (created_by) {
        whereSQL += " AND j.client_id = ?";
        params.push(created_by);
    }
    if (budget_min) {
        whereSQL += " AND j.budget >= ?";
        params.push(budget_min);
    }

    if (budget_max) {
        whereSQL += " AND j.budget <= ?";
        params.push(budget_max);
    }

    if (tag) {
        whereSQL += " AND j.tag = ?";
        params.push(tag);
    }
    if (status) {
        whereSQL += " AND j.status = ?";
        params.push(status);
    }
    if (category) {
        let categoryArray = Array.isArray(category)
            ? category
            : category.toString().replace(/[\[\]]/g, "").split(",");

        // convert to numbers
        categoryArray = categoryArray.map(c => Number(c.trim()));
        const placeholders = categoryArray.map(() => "?").join(",");
        whereSQL += ` AND j.id IN (
            SELECT job_id 
            FROM job_categories 
            WHERE categories_id IN (${placeholders})
        )`;
        params.push(...categoryArray);
    }

    //sort
    const validSort = ["created_at", "title"];
    const validOrder = ["ASC", "DESC"];

    sort_by = validSort.includes(sort_by) ? sort_by : "created_at";
    order = validOrder.includes(order) ? order : "ASC";

    const sortSQL = ` ORDER BY ${sort_by} ${order} `;

    // Query data
    let rawJobs=[];
    if(userId==null){
        rawJobs = await jobQuery.getAllJobPublic(whereSQL,params,per_page,offset,sortSQL);
    }else{
        rawJobs = await jobQuery.getAllJob(whereSQL,params,per_page,offset,sortSQL,userId);
    }
      const dataJobs=[];
      for(let i=0;i<rawJobs.length;i++){
        const job=rawJobs[i];
        const jobData={
            id:job.job_id,
            title: job.title,
            description:job.description,
            thumbnail:baseUpload+job.thumbnail,
            budget:job.budget,
            deadline:job.deadline,
            tag: job.tag==1 ? "normal" : "urgent",
            status: job.status==1 ? "open" : (job.status==2 ? "hired" : "completed"),
            categories: jobCategory(job),
            is_applied:job.is_applied,
            created_by:{
                user_id: job.user_id,
                client_id: job.client_id,
                name:job.client_name,
                company_name:job.company_name,
                avatar:baseUpload+job.avatar
            },
            created_at:job.created_at,
            updated_at:job.updated_at
        }
        dataJobs.push(jobData);
      }
      
    
      // Query total count
      const count = await jobQuery.countAllJobs(whereSQL, params);
      const totalItems = count[0].total;
    
      const paginated = await pagination(page, per_page, totalItems);
      
    
      return {
        status: 200,
        result: true,
        message: "Get all Job Successfully",
        data: dataJobs,
        paginate : paginated.pagination
      };
}
const getJobById=async(job_id,userId=null)=>{
    // const getJob=await jobQuery.getJobDetailById(job_id);
    let getJob=[];
    if(userId==null){
        getJob=await jobQuery.getJobDetailByIdPublic(job_id);
    }
    else{
        getJob=await jobQuery.getJobDetailById(job_id,userId);
    }
    if(getJob.length===0){
        return { status: 404, result: false, message: `Job id: ${job_id} is not found!`}
    }
    const job=getJob[0];

    const jobData={
        id:job.job_id,
        title: job.title,
        description:job.description,
        thumbnail:baseUpload+job.thumbnail,
        budget:job.budget,
        deadline:job.deadline,
        tag: job.tag==1 ? "normal" : "urgent",
        status: job.status==1 ? "open" : (job.status==2 ? "hired" : "completed"),
        categories: jobCategory(job),
        is_applied:job.is_applied,
        created_by:{
            user_id: job.user_id,
            client_id: job.client_id,
            name:job.client_name,
            company_name:job.company_name,
            avatar:baseUpload+job.avatar
        },
        created_at:job.created_at,
        updated_at:job.updated_at
    }
    return { status: 200, result: true, message: 'Get Job Detail successfully!', data:jobData};
}

const deleteJob=async(job_id)=>{
    const existJob=await jobQuery.getJobById(job_id);
    const oldThumbnail=existJob[0].thumbnail;
    const path='./public/uploads/';

    await jobQuery.deleteJob(job_id);
    if (oldThumbnail && oldThumbnail !== dThumbnail && fs.existsSync(path+oldThumbnail)) {
        fs.unlinkSync(path + oldThumbnail); //remove old img 
    }
    
    return { status: 200, result: true, message: 'Delete job successfully!'};
}

const jobCategory=(job)=>{
    const categoryIds=job.categories_id? job.categories_id.split(',') : [];
    const categoryNames=job.categories? job.categories.split(','):[];
    const categories = [];
    for (let j = 0; j < categoryIds.length; j++) {
        categories.push({
            id: Number(categoryIds[j]),
            name: categoryNames[j]
        });
    }
    return categories;
}





export {
    getAllJob,
    getJobById,
    createJob,
    deleteJob,
    editJob,
    editJobStatus,
    editJobThumbnail,
    deleteJobThumbnail
}