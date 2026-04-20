import * as userQuery from "../models/user.model.js";
import { pagination } from "../utils/pagination.js";

const baseUpload=`${process.env.HOST}uploads/`;
const displayAllUsers = async (query) => {
  let { search="" , role, sort_by, order, page, per_page } = query;

  page = parseInt(page) || 1;
  per_page = parseInt(per_page) || 10;
  const offset = (page - 1) * per_page;

  let searchPattern = `%${search}%`;
  let whereSQL = " WHERE full_name LIKE ?";
  let params = [];
  params.push(searchPattern);

  if (role) {
    whereSQL += " AND role = ?";
    params.push(role);
  }

  //sort
  const validSort = ["created_at", "full_name"];
  const validOrder = ["ASC", "DESC"];

  sort_by = validSort.includes(sort_by) ? sort_by : "created_at";
  order = validOrder.includes(order) ? order : "ASC";

  const sortSQL = ` ORDER BY ${sort_by} ${order} `;

  // Query data
  const data = await userQuery.getAllUsers(
    whereSQL,
    params,
    per_page,
    offset,
    sortSQL
  );

  let dataUser=[];
  for(let user of data){
    let userDetail={
      id:user.id,
      full_name:user.full_name,
      email:user.email,
      role:user.role==1?"client": user.role==2?"freelancer":"admin",
      avatar:baseUpload+user.avatar,
      created_at:user.created_at,
      updated_at:user.updated_at
    }
    dataUser.push(userDetail);
  }

  // Query total count
  const count = await userQuery.countAllUsers(whereSQL, params);
  const totalItems = count[0].total;

  const paginated = await pagination(page, per_page, totalItems);

  return {
    status: 200,
    result: true,
    message: "Get all User Successfully",
    data: dataUser,
    paginate : paginated.pagination
  };
};

const displayUserDetail=async(id)=>{
  const user=await userQuery.getUserById(id);
  if(user.length===0){
    return { status: 404, result: false, message: 'This user is not found' };
  }
  let detailUser;
  let role='';
  let roleInfo=[];
  if(user[0].role==1){
    role="client";
    detailUser=await userQuery.getClientByUserId(id);
    const c=detailUser[0];
    if(c){
        roleInfo=c;
    }
  }else if(user[0].role==2){
    role="freelancer";
    detailUser=await userQuery.getFreelancerByUserId(id);
    const f = detailUser[0]; 
    if(f){
      roleInfo = {
        freelancer_id: f.freelancer_id,
        name: f.freelancer_name,
        portfolio_link: f.link,
        skills: detailUser
            .filter(r => r.skill_id !== null)
            .map(r => ({
                id: r.ownSkill_id,
                skill_id:r.skill_id,
                name: r.skill_name
            })),
        rating : f.rating,
        rating_updated_at : f.rating_updated_at
      };
    }
    
  }else{
    return { status: 403, result: false, message: 'Cannot Get Data of Admin' };
  }
  const userDetail={
    id:user[0].id,
    fullName: user[0].full_name,
    email:user[0].email,
    bio:user[0].bio,
    avatar:baseUpload+user[0].avatar,
    role: role,
    roleInfo:roleInfo,
    phone:user[0].phone,
    social_media:{
      telegram_link:user[0].telegram_link,
      facebook_link:user[0].facebook_link,
      instagram_link:user[0].instagram_link,
      linkedin_link:user[0].linkedin_link,
      twitter_link:user[0].twitter_link
    },
    created_at:user[0].created_at,
    updated_at:user[0].updated_at
  }
  return { status: 200, result: true, message: "Get User Detail Info successfully",data:userDetail };
}
const deleteUser=async(id)=>{
  const user=await userQuery.getUserById(id);
  if(user.length===0){
    return { status: 404, result: false, message: 'This user is not found' };
  }
  if(user[0].role===3){
    return { status: 400, result: false, message: 'Cannot Delete Admin account' };
  }
  await userQuery.deleteUser(id);
  return { status: 200, result: true, message: `Delete User id: ${id} Successfully` };
}

export {
  displayAllUsers,
  displayUserDetail,
  deleteUser
}
