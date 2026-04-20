import * as userQuery from "../models/user.model.js";
import * as skillQuery from "../models/skill.model.js"
import { pagination } from "../utils/pagination.js";

const getAllSkills=async(query)=>{
    let { search="" , sort_by, order, page, per_page } = query;
    page = parseInt(page) || 1;
    per_page = parseInt(per_page) || 10;
    const offset = (page - 1) * per_page;

    let searchPattern = `%${search}%`;
    let whereSQL = " WHERE name LIKE ?";
    let params = [];
    params.push(searchPattern);

    //sort
    const validSort = ["created_at", "name"];
    const validOrder = ["ASC", "DESC"];

    sort_by = validSort.includes(sort_by) ? sort_by : "created_at";
    order = validOrder.includes(order) ? order : "ASC";

    const sortSQL = ` ORDER BY ${sort_by} ${order} `;

    // Query data
    const data = await skillQuery.getAllSkills(
      whereSQL,
      params,
      per_page,
      offset,
      sortSQL
    );
    // const data=skills.map(skill => ({
    //   ...skill,
    //   is_used: skill.is_used==1?true:false
    // }));

    // Query total count
    const count = await skillQuery.countAllSkills(whereSQL, params);
    const totalItems = count[0].total;

    const paginated = await pagination(page, per_page, totalItems);

    return {
      status: 200,
      result: true,
      message: "Get all Skill Successfully",
      data: data,
      paginate : paginated.pagination
    };
}

const getSkill=async(id)=>{
    const skill=await skillQuery.getSkillById(id);
    if(skill.length===0){
        return { status: 404, result: false, message: 'This skill is not found' };
    }

    return {
      status: 200,
      result: true,
      message: "Get skill Successfully",
      data: skill[0]
    };

}

const deleteSkill=async(id)=>{
    const skill=await skillQuery.getSkillById(id);
    if(skill.length===0){
        return { status: 404, result: false, message: 'This skill is not found' };
    }

    const usedSkill=await skillQuery.getFreelancerSkillBySkillId(id);
    if(usedSkill.length!==0){
        return { status: 400, result: false, message: 'Cannot delete skill that already used' };
    }

    await skillQuery.deleteSKill(id);

    return {
      status: 200,
      result: true,
      message: "Delete skill Successfully"
    };
}
const createSkill=async(name)=>{
  const skill=await skillQuery.getSkillByName(name);
  if(skill.length!==0){
    return { status: 409, result: false, message: 'This skill name already exist' };
  }
  const result=await skillQuery.createSkill([name]);
  return{
    status: 200,
    result: true,
    message: "Create skill Successfully",
    data:{
      id:result.insertId,
      name:name
    }
  }

}
const updateSkill=async(name,id)=>{
  const skill=await skillQuery.getSkillById(id);
  if(skill.length===0){
      return { status: 404, result: false, message: 'This skill is not found' };
  }
  const existSkill=await skillQuery.getSkillByName(name);
  if(existSkill.length!==0){
    return { status: 409, result: false, message: 'This skill name already exist' };
  }
  await skillQuery.updateSkill([name,id]);
  return{
    status: 200,
    result: true,
    message: "Update skill Successfully"
  }
}


const deleteOwnSkill=async(user,id)=>{
  const existSkill=await skillQuery.getFreelancerSkillById(id);
  if(existSkill.length===0){
    return { status: 404, result: false, message: 'This id is not found to delete' };
  }
  const ownerSkill=existSkill[0].freelancer_id;
  if(ownerSkill!==user.id){
    return { status: 403, result: false, message: "You can not delete other's skills" };
  }
  await skillQuery.deleteOwnSkill([id,user.id]);
  return{
    status: 200,
    result: true,
    message: "Delete your own skill Successfully"
  }

}
const addOwnSkill=async(user,skill_id)=>{
  const skill=await skillQuery.getSkillById(skill_id);
  if(skill.length===0){
      return { status: 404, result: false, message: 'This skill is not found' };
  }
  const existOwnSkill=await skillQuery.getexistFreelancerSkill([skill_id,user.id]);
  if(existOwnSkill.length!==0){
      return { status: 409, result: false, message: 'This skill is already added in your profile' };
  }
  const result=await skillQuery.createOwnSkill([user.id,skill_id]);
  return{
    status: 200,
    result: true,
    message: "Create skill Successfully",
    data:{
      id:result.insertId,
      skill_id:skill[0].id,
      name:skill[0].name
    }
  }
}

export{
    getAllSkills,
    getSkill,
    deleteSkill,
    createSkill,
    updateSkill,
    deleteOwnSkill,
    addOwnSkill
    
}