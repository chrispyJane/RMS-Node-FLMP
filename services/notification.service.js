import * as notiQuery from '../models/notification.model.js';
import { pagination } from "../utils/pagination.js";


const getAllNotification=async(user,query)=>{
    let {order,read,page, per_page}=query;
    page = parseInt(page) || 1;
    per_page = parseInt(per_page) || 10;
    const offset = (page - 1) * per_page;

    let whereSQL = " WHERE user_id=? ";
    let params = [];
    params.push(user.id);

    if(read){
        if(read==true||read=="true"){
            whereSQL += " AND is_read=? ";
            params.push(2);
        }else if(read==false||read=="false"){
            whereSQL += " AND is_read=? ";
            params.push(1);
        }
    }
    //sort
    const validOrder = ["ASC", "DESC"];
    order = validOrder.includes(order) ? order : "ASC";

    const sortSQL = ` ORDER BY created_at ${order} `;
    const rawnoti = await notiQuery.getAllNotification(
        whereSQL,
        params,
        per_page,
        offset,
        sortSQL
    );
    const dataNotifications=[];
    for(let i=0;i<rawnoti.length;i++){
      const noti=rawnoti[i];
      const notiData={
          id:noti.id,
          title: noti.title,
          message:noti.message,
          type:noti.type,
          target_type:noti.target_type,
          target_id:noti.target_id,
          is_read: noti.is_read==1 ? false : true,
          created_at:noti.created_at,
          updated_at:noti.updated_at
      }
      dataNotifications.push(notiData);
    }

    const count = await notiQuery.countAllNotifications(whereSQL, params);
    const totalItems = count[0].total;

    const paginated = await pagination(page, per_page, totalItems);
    return {
      status: 200,
      result: true,
      message: "Get all notifications Successfully",
      data: dataNotifications,
      paginate : paginated.pagination
    };
}
const getNotiById=async(user,id)=>{
    const userId=user.id;
    const existNoti=await notiQuery.getNotiById(id);
    if(existNoti.length===0){
        return { status: 404, result: false, message: `Notification is not found!`}
    }
    if(existNoti[0].user_id!==userId){
        return { status: 400, result: false, message: `Cannot get notification that is not your own!`}
    }
    const noti=existNoti[0];
    const notiData={
        id:noti.id,
        title: noti.title,
        message:noti.message,
        type:noti.type,
        target_type:noti.target_type,
        target_id:noti.target_id,
        is_read: noti.is_read==1 ? false : true,
        created_at:noti.created_at,
        updated_at:noti.updated_at
    }
    return { status: 200, result: true, message: 'Get notification successfully!', data:notiData};

}
const markAllNotiAsRead=async(user)=>{
    const userId=user.id;
    let whereSQL = " WHERE user_id=? AND is_read=?";
    let params = [2,userId,1];
    const result=await notiQuery.updateNotification(whereSQL,params);
    return {
      status: 200,
      result: true,
      message: "Mark all notifications as read Successfully",
      data:{
        affectedRows:result.affectedRows
      }
    };
}
const markNotiAsRead=async(user,notiId)=>{
    const userId=user.id;
    const existNoti=await notiQuery.getNotiById(notiId);
    if(existNoti.length===0){
        return { status: 404, result: false, message: `Notification is not found!`}
    }
    if(existNoti[0].user_id!==userId){
        return { status: 400, result: false, message: `Cannot Mark notification that is not your own!`}
    }
    if(existNoti[0].is_read===2){
        return { status: 400, result: false, message: `This Notification is already marked as read!`}
    }

    let whereSQL = " WHERE id=?";
    let params = [2,notiId];
    await notiQuery.updateNotification(whereSQL,params);
    return {
      status: 200,
      result: true,
      message: `Mark notification id ${notiId} as read Successfully`,
    };
}
const markNotiAsUnRead=async(user,notiId)=>{
    const userId=user.id;
    const existNoti=await notiQuery.getNotiById(notiId);
    if(existNoti.length===0){
        return { status: 404, result: false, message: `Notification is not found!`}
    }
    if(existNoti[0].user_id!==userId){
        return { status: 400, result: false, message: `Cannot Mark notification that is not your own!`}
    }
    if(existNoti[0].is_read===1){
        return { status: 400, result: false, message: `This Notification is already marked as un-read!`}
    }

    let whereSQL = " WHERE id=?";
    let params = [1,notiId];
    await notiQuery.updateNotification(whereSQL,params);
    return {
      status: 200,
      result: true,
      message: `Mark notification id ${notiId} as un-read Successfully`,
    };
}
const deleteNotification=async(user,notiId)=>{
    const userId=user.id;
    const existNoti=await notiQuery.getNotiById(notiId);
    if(existNoti.length===0){
        return { status: 404, result: false, message: `Notification is not found!`}
    }
    if(existNoti[0].user_id!==userId){
        return { status: 400, result: false, message: `Cannot delete notification that is not your own!`}
    }
    await notiQuery.deleteNotification(notiId);
    return {
      status: 200,
      result: true,
      message: `Delete Notification Successfully`,
    };
}


export{
    getAllNotification,
    getNotiById,
    markAllNotiAsRead,
    markNotiAsRead,
    markNotiAsUnRead,
    deleteNotification
}
    