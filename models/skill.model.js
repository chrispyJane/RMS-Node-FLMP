import {executeQuery}from'../utils/dbQuery.js';

const getAllSkills=async(whereSQL, params, limit, offset, sortSQL)=>{
    // const sql=`
    //     SELECT * from skills
    //     ${whereSQL}
    //     ${sortSQL}
    //     LIMIT ? OFFSET ?
    // `;
    const sql = `
        SELECT 
            s.*,
            -- Check if skill is used in freelancer_skills
            IF(COUNT(fs.skill_id) > 0, TRUE, FALSE) AS is_used
        FROM skills s
        LEFT JOIN freelancer_skills fs
        ON fs.skill_id = s.id
        ${whereSQL}
        GROUP BY s.id
        ${sortSQL}
        LIMIT ? OFFSET ?
    `;
    return await executeQuery(sql,[...params, limit, offset]);
}
const countAllSkills = async (whereSQL, params) => {
    const sql = `
        SELECT COUNT(*) AS total
        FROM skills
        ${whereSQL}
    `;
    return await executeQuery(sql, params);
};
const getSkillById=async(id)=>{
    const sql=`SELECT 
            s.*,
            -- Check if skill is used in freelancer_skills
            IF(COUNT(fs.skill_id) > 0, TRUE, FALSE) AS is_used
        FROM skills s
        LEFT JOIN freelancer_skills fs
        ON fs.skill_id = s.id
        WHERE s.id=?
        GROUP BY s.id `;
    return await executeQuery(sql,[id]);
}
const getSkillByName=async(name)=>{
    const sql=`SELECT * from skills WHERE name LIKE ?`;
    return await executeQuery(sql,[name]);
}
const createSkill=async(value)=>{
    const sql=`INSERT INTO skills(name) VALUES (?)`;
    return await executeQuery(sql,value);
}

const updateSkill=async(value)=>{
    const sql=`UPDATE skills SET name=? WHERE id=?`;
    return await executeQuery(sql,value);
}
const deleteSKill=async(id)=>{
    const sql=`DELETE from skills WHERE id=?`;
    return await executeQuery(sql,[id]);
}

const getFreelancerSkillBySkillId=async(skill_id)=>{
    const sql=`SELECT * FROM freelancer_skills WHERE skill_id=?`;
    return await executeQuery(sql,[skill_id]);
}

const getFreelancerSkillById=async(id)=>{
    const sql= `SELECT * FROM freelancer_skills WHERE id=?`;
    return await executeQuery(sql,[id]);

}
const getexistFreelancerSkill=async(value)=>{
    const sql= `SELECT * FROM freelancer_skills WHERE skill_id=? AND freelancer_id=?`;
    return await executeQuery(sql,value);
}

const deleteOwnSkill=async(value)=>{
    const sql=`DELETE FROM freelancer_skills WHERE id=? AND freelancer_id=?`;
    return await executeQuery(sql,value);
}
const createOwnSkill=async(value)=>{
    const sql=`INSERT INTO freelancer_skills(freelancer_id, skill_id) VALUES (?,?)`;
    return await executeQuery(sql,value);
}


export{
    getAllSkills,
    countAllSkills,
    getSkillById,
    createSkill,
    deleteSKill,
    getFreelancerSkillBySkillId,
    getFreelancerSkillById,
    getSkillByName,
    updateSkill,
    deleteOwnSkill,
    getexistFreelancerSkill,
    createOwnSkill
}