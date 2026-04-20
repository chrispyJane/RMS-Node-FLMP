
import {executeQuery}from'../utils/dbQuery.js';
import * as userQuery from '../models/user.model.js';

const baseUpload=`${process.env.HOST}uploads/`;
const summaryDataFreelancer=async(userId)=>{
  const serviceSQL = `
      SELECT COUNT(*) AS total_services
            FROM services
            WHERE freelancer_id = ?
  `;
  const appSQL = `
      SELECT 
          COUNT(*) AS total_applications,
          SUM(status = 1) AS pending,
          SUM(status = 2) AS approved,
          SUM(status = 3) AS rejected
      FROM applications 
      WHERE freelancer_id = ?
  `;
  const ratingSQL = `
        SELECT 
            COUNT(*) AS total_reviews,
            AVG(rating) AS avg_rating
        FROM reviews
        WHERE freelancer_id = ?
    `;
  const serviceResult=await executeQuery(serviceSQL,[userId]);
  const appResult=await executeQuery(appSQL,[userId]);
  const ratingResult=await executeQuery(ratingSQL,[userId]);
  
  const data={
    freelancer_id:serviceResult[0].freelancer_id,
    total_services:serviceResult[0].total_services,
    total_applications: appResult[0].total_applications || 0,
    approved: Number(appResult[0].approved) || 0,
    rejected: Number(appResult[0].rejected) || 0,
    pending: Number(appResult[0].pending) || 0,
    total_reviews:ratingResult[0].total_reviews,
    average_rating: Number(ratingResult[0].avg_rating).toFixed(2)
  }
  return { status: 200, result: true, message: 'Get Summary Data successfully!', data:data};
}

const summaryDataClient=async(userId)=>{
  const jobSQL = `
      SELECT 
          COUNT(*) AS total_jobs,
          SUM(status = 1) AS open_jobs,
          SUM(status = 2) AS hired_jobs,
          SUM(status = 3) AS completed_jobs
      FROM jobs
      WHERE client_id = ?
  `;
  const appSQL = `
      SELECT 
          COUNT(*) AS total_applications,
          SUM(a.status = 1) AS pending,
          SUM(a.status = 2) AS approved,
          SUM(a.status = 3) AS rejected
      FROM applications a
      JOIN jobs j ON j.id = a.job_id
      WHERE j.client_id = ?
  `;
  const jobResult=await executeQuery(jobSQL,userId);
  const appResult=await executeQuery(appSQL,userId);
  const data={
    client_id: userId,
    total_jobs: jobResult[0].total_jobs || 0,
    open_jobs: Number(jobResult[0].open_jobs) || 0,
    hired_jobs: Number(jobResult[0].hired_jobs) || 0,
    completed_jobs: Number(jobResult[0].completed_jobs) || 0,
    total_applications: appResult[0].total_applications || 0,
    approved: Number(appResult[0].approved) || 0,
    rejected: Number(appResult[0].rejected) || 0,
    pending: Number(appResult[0].pending) || 0
  }
  return { status: 200, result: true, message: 'Get Summary Data successfully!', data:data};
  
}

const summaryDataAdmin=async()=>{
    const userSQL = `
        SELECT 
            COUNT(*) AS total_users,
            SUM(role = 1) AS total_clients,
            SUM(role = 2) AS total_freelancers
        FROM users
    `;
    const jobSQL = `
        SELECT 
            COUNT(*) AS total_jobs,
            SUM(status = 1) AS open_jobs,
            SUM(status = 2) AS hired_jobs,
            SUM(status = 3) AS completed_jobs
        FROM jobs
    `;
    const appSQL = `
        SELECT 
            COUNT(*) AS total_applications,
            SUM(status = 1) AS pending,
            SUM(status = 2) AS approved,
            SUM(status = 3) AS rejected
        FROM applications
    `;
    const serviceSQL = `
        SELECT COUNT(*) AS total_services
        FROM services
    `;
    const skillSQL = `
        SELECT COUNT(*) AS total_skills 
        FROM skills;
    `;
    const categorySQL = `
        SELECT COUNT(*) AS total_categories 
        FROM categories;
    `;
    const userResult=await executeQuery(userSQL,[]);
    const jobResult=await executeQuery(jobSQL,[]);
    const serviceResult=await executeQuery(serviceSQL,[]);
    const appResult=await executeQuery(appSQL,[]);
    const skillResult=await executeQuery(skillSQL,[]);
    const categoryResult=await executeQuery(categorySQL,[]);
    const data={
        user: {
            total:userResult[0].total_users,
            total_client:Number(userResult[0].total_clients),
            total_freelancer:Number(userResult[0].total_freelancers)
        },
        jobs: {
            total:jobResult[0].total_jobs,
            total_open:Number(jobResult[0].open_jobs),
            total_hired:Number(jobResult[0].hired_jobs),
            total_completed:Number(jobResult[0].completed_jobs)
        },
        applications: {
            total:appResult[0].total_applications,
            total_pending:Number(appResult[0].pending),
            total_approved:Number(appResult[0].approved),
            total_rejected:Number(appResult[0].rejected)
        },
        services: {
            total:serviceResult[0].total_services
        },
        skills: {
            total:skillResult[0].total_skills
            
        },
        categories:{
            total:categoryResult[0].total_categories
        }
    }
    return { status: 200, result: true, message: 'Get Summary Data successfully!', data:data};
}

const workHistoryClient = async (user,clientId) => {
    const existingUser=await userQuery.getUserById(clientId);
    if(existingUser.length==0){
        return {status: 404,result: false,message: `User is not found!`,};
    }
    if(existingUser[0].role!==1){
        return {status: 400,result: false,message: `Cannot get work history from user that's not a client!`};
    }
    if(existingUser[0].id!==user.id && user.role!==3){
        return {status: 403,result: false,message: `Only the owner or Admin that can get the work history`};
    }
    const sql=`
            SELECT 
            j.id AS job_id,
            j.title AS job_title,
            j.status,
            j.thumbnail,
            u.id AS user_id,
            u.full_name AS freelancer_name,
            u.avatar,
            a.status AS application_status,
            a.updated_at,
            r.rating
        FROM jobs j
        JOIN applications a 
        ON a.job_id = j.id AND a.status = 2
        LEFT JOIN reviews r
        ON r.job_id=j.id
        LEFT JOIN users u 
        ON u.id = a.freelancer_id
        WHERE j.client_id = ?
        ORDER BY j.id, a.updated_at
    `;
    const result=await executeQuery(sql,[clientId]);
    const dataHistory=[]
    for(let data of result){
        dataHistory.push({
            job_id:data.job_id,
            job_title:data.job_title,
            thumbnail:baseUpload+data.thumbnail,
            job_status: data.status==1?"open":data.status==2?"hired":"completed",
            freelancer:{
                user_id:data.user_id,
                full_name:data.freelancer_name,
                avatar:baseUpload+data.avatar,
            },
            rating:data.rating,
            hired_at:data.updated_at
        })
    }

    return {
      status: 200,
      result: true,
      message: "Get Client's work history  successfully",
      data: dataHistory,
    };

};

export{
    summaryDataAdmin,
    summaryDataFreelancer,
    summaryDataClient,
    workHistoryClient
}
