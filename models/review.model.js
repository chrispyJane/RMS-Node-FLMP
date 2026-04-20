import {executeQuery}from'../utils/dbQuery.js';

// Check if freelancer was approved for the job
const checkApprovedFreelancer = async (jobId, freelancerId) => {
    const sql = `
        SELECT * FROM applications
        WHERE job_id = ? AND freelancer_id = ? AND status = 2
    `;
    return await executeQuery(sql, [jobId, freelancerId]);
};

// Check job is completed
const checkJobCompleted = async (jobId) => {
    const sql = `SELECT * FROM jobs WHERE id = ? AND status = 3`;
    return await executeQuery(sql, [jobId]);
};

// Check duplicate review
const checkDuplicateReview = async (jobId, freelancerId, clientId) => {
    const sql = `
        SELECT * FROM reviews 
        WHERE job_id = ? AND freelancer_id = ? AND client_id = ?
    `;
    return await executeQuery(sql, [jobId, freelancerId, clientId]);
};

// Create new review
const createReview = async (value) => {
    const sql = `
        INSERT INTO reviews (job_id, client_id, freelancer_id, rating, comment)
        VALUES (?,?,?,?,?)
    `;
    return await executeQuery(sql, value);
};

// Update freelancer rating (average)
const updateFreelancerRating = async (freelancerId) => {
    const sql = `
        UPDATE freelancer_profiles fp
        SET 
            fp.average_rating = (
                SELECT AVG(rating) 
                FROM reviews 
                WHERE freelancer_id = fp.user_id
            ),
            fp.rating_updated_at = NOW()
        WHERE fp.user_id = ?;
    `;
    return await executeQuery(sql, [freelancerId]);
};

const getAllReview=async(id,limit,offset)=>{
    const sql=`SELECT 
            r.*,
            cp.company_name ,
            c.full_name AS client_name,
            c.avatar 
        FROM reviews r
        LEFT JOIN client_profiles cp ON r.client_id = cp.user_id
        LEFT JOIN users c ON r.client_id = c.id
        WHERE r.freelancer_id = ?
        ORDER BY r.created_at DESC
        LIMIT ? OFFSET ?
    `;
    return await executeQuery(sql, [id,limit,offset]);
}
const countAllReview=async(id)=>{
    const sql=`SELECT 
            COUNT(DISTINCT r.id) AS total
        FROM reviews r
        LEFT JOIN client_profiles cp ON r.client_id = cp.user_id
        LEFT JOIN users c ON r.client_id = c.id
        WHERE r.freelancer_id = ?
    `;
    return await executeQuery(sql, [id]);
}
const getAvgReview=async(id)=>{
    const sql=`
        SELECT average_rating,rating_updated_at
            FROM freelancer_profiles
            WHERE freelancer_id = ?
    `;
    return await executeQuery(sql, [id]);
}
const getClientReview=async(id,limit,offset)=>{
    const sql=`SELECT r.*, 
            u.full_name AS freelancer_name,
            fp.average_rating,
            fp.rating_updated_at,
            u.avatar AS avatar
        FROM reviews r
        LEFT JOIN freelancer_profiles fp ON fp.user_id = r.freelancer_id
        LEFT JOIN users u ON u.id = r.freelancer_id
        WHERE r.client_id = ?
        ORDER BY r.created_at DESC
        LIMIT ? OFFSET ?
    `;
    return await executeQuery(sql, [id,limit,offset]);
}
const countAllClientReview=async(id)=>{
    const sql=`SELECT 
            COUNT(DISTINCT r.id) AS total
        FROM reviews r
        LEFT JOIN users u ON u.id = r.freelancer_id
        WHERE r.client_id = ?
    `;
    return await executeQuery(sql, [id]);
}


export {
    checkApprovedFreelancer,
    checkJobCompleted,
    checkDuplicateReview,
    createReview,
    updateFreelancerRating,
    getAllReview,
    countAllReview,
    getAvgReview,
    getClientReview,
    countAllClientReview
};
