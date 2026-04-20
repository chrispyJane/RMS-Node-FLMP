import * as jobQuery from "../models/jobs.model.js";
import * as notiQuery from "../models/notification.model.js";
import * as reviewQuery from "../models/review.model.js";
import { notificationTemplates } from "../utils/notificationTemplate.js";

import { pagination } from "../utils/pagination.js";
const baseUpload=`${process.env.HOST}uploads/`;

const createReview = async (user, body) => {
    const clientId=user.id;
    const { job_id,freelancer_id, rating, comment } = body;
    const job=await jobQuery.getJobById(job_id);
    if(job.length===0){
        return {status: 400,result: false,message: "Job is not found"};
    }
    if(job[0].client_id!==clientId){
        return {status: 403,result: false,message: "Only owner of the job can do this action"};
    }

    const jobCompleted = await reviewQuery.checkJobCompleted(job_id);
    if (jobCompleted.length === 0) {
        return {status: 400,result: false,message: "Cannot review while the job is not yet completed!"};
    }

    const approved = await reviewQuery.checkApprovedFreelancer(job_id, freelancer_id);
    if (approved.length === 0) {
        return { status: 403,result: false,message: "You can only review a freelancer who was approved for your job"};
    }

    const existed = await reviewQuery.checkDuplicateReview(job_id, freelancer_id, clientId);
    if (existed.length !==0) {
        return { status: 409,result: false, message: "You already reviewed this freelancer for this job"};
    }
    const reviewResult=await reviewQuery.createReview([job_id, clientId, freelancer_id, rating, comment]);
    await reviewQuery.updateFreelancerRating(freelancer_id);

    const noti=notificationTemplates.newReview(freelancer_id,reviewResult.insertId);
    await notiQuery.createNotification([noti.user_id, noti.title, noti.message, noti.type, noti.target_type, noti.target_id, noti.is_read]);

    return {
        status: 201,
        result: true,
        message: "Review submitted successfully"
    };
};
const getAllReview=async(userId,query)=>{
    let {page, per_page} = query;
    page = parseInt(page) || 1;
    per_page = parseInt(per_page) || 10;
    const offset = (page - 1) * per_page;

    const rawReview=await reviewQuery.getAllReview(userId,per_page,offset);
    const dataReviews=[];
    for(let i=0;i<rawReview.length;i++){
        const review=rawReview[i];
        const data={
            id:review.id,
            review_by:{
                client:review.client_id,
                name:review.client_name,
                company_name:review.company_name,
                avatar:baseUpload+review.avatar
            },
            job_id:review.job_id,
            rating:review.rating,
            comment:review.comment,
            created_at:review.created_at,
            updated_at:review.updated_at
        }
        dataReviews.push(data);
    }
    const count = await reviewQuery.countAllReview(userId);
    const totalItems = count[0].total;
    const paginated = await pagination(page, per_page, totalItems);
    return {
      status: 200,
      result: true,
      message: "Get all review Successfully",
      data: dataReviews,
      paginate : paginated.pagination
    };

}
const getClientReview=async(userId,query)=>{
    let {page, per_page} = query;
    page = parseInt(page) || 1;
    per_page = parseInt(per_page) || 10;
    const offset = (page - 1) * per_page;

    const rawReview=await reviewQuery.getClientReview(userId,per_page,offset);
    const dataReviews=[];
    
    for(let i=0;i<rawReview.length;i++){
        const review=rawReview[i];
        const data={
            id:review.id,
            review_to:{
                freelancer_id:review.freelancer_id,
                name:review.freelancer_name,
                avatar:baseUpload+review.avatar,
                average_rating:review.average_rating,
                rating_updated_at:review.rating_updated_at
            },
            job_id:review.job_id,
            rating:review.rating,
            comment:review.comment,
            created_at:review.created_at,
            updated_at:review.updated_at
        }
        dataReviews.push(data);
    }
    const count = await reviewQuery.countAllClientReview(userId);
    const totalItems = count[0].total;
    const paginated = await pagination(page, per_page, totalItems);
    return {
      status: 200,
      result: true,
      message: "Get all review Successfully",
      data: dataReviews,
      paginate : paginated.pagination
    };
}


export {
    createReview,
    getAllReview,
    getClientReview
};


