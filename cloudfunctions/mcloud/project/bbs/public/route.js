/**
 * Notes: 路由配置文件
  * Ver : CCMiniCloud Framework 2.0.1 ALL RIGHTS RESERVED BY vx0616z (wechat)
 * User: CC
 * Date: 10-14 07:00:00
 */

module.exports = {
	'test/test': 'test/test_controller@test',
	'test/db_check': 'test/test_controller@dbCheck',

	'job/timer': 'job_controller@minuteJob',

	'home/setup_get': 'home_controller@getSetup',

	'passport/login': 'passport_controller@login',
	'passport/phone': 'passport_controller@getPhone',
	'passport/my_detail': 'passport_controller@getMyDetail',
	'passport/register': 'passport_controller@register',
	'passport/edit_base': 'passport_controller@editBase',

	// 收藏
	'fav/update': 'fav_controller@updateFav',
	'fav/del': 'fav_controller@delFav',
	'fav/is_fav': 'fav_controller@isFav',
	'fav/my_list': 'fav_controller@getMyFavList',

	'admin/home': 'admin/admin_home_controller@adminHome',
	'admin/clear_vouch': 'admin/admin_home_controller@clearVouchData',

	'admin/login': 'admin/admin_mgr_controller@adminLogin',
	'admin/mgr_list': 'admin/admin_mgr_controller@getMgrList',
	'admin/mgr_insert': 'admin/admin_mgr_controller@insertMgr',
	'admin/mgr_del': 'admin/admin_mgr_controller@delMgr',
	'admin/mgr_detail': 'admin/admin_mgr_controller@getMgrDetail',
	'admin/mgr_edit': 'admin/admin_mgr_controller@editMgr',
	'admin/mgr_status': 'admin/admin_mgr_controller@statusMgr',
	'admin/mgr_pwd': 'admin/admin_mgr_controller@pwdMgr',
	'admin/log_list': 'admin/admin_mgr_controller@getLogList',
	'admin/log_clear': 'admin/admin_mgr_controller@clearLog',

	'admin/setup_set': 'admin/admin_setup_controller@setSetup',
	'admin/setup_set_content': 'admin/admin_setup_controller@setContentSetup',
	'admin/setup_qr': 'admin/admin_setup_controller@genMiniQr',

	// 用户
	'admin/user_list': 'admin/admin_user_controller@getUserList',
	'admin/user_detail': 'admin/admin_user_controller@getUserDetail',
	'admin/user_del': 'admin/admin_user_controller@delUser',
	'admin/user_status': 'admin/admin_user_controller@statusUser',

	'admin/user_data_get': 'admin/admin_user_controller@userDataGet',
	'admin/user_data_export': 'admin/admin_user_controller@userDataExport',
	'admin/user_data_del': 'admin/admin_user_controller@userDataDel',


	// 内容  
	'home/list': 'home_controller@getHomeList',

	// 论坛  
	'home/list': 'home_controller@getHomeList',
	'product/list': 'product_controller@getProductList',
	'product/user_detail': 'product_controller@getUserDetail',
	'product/user_order_list': 'product_controller@getUserOrderList',
	'product/my_fav_user_list': 'product_controller@getMyFavUserList',
	'product/my_like_list': 'product_controller@getMyLikeProductList',
	'product/my_list': 'product_controller@getMyProductList',
	'product/view': 'product_controller@viewProduct',
	'product/like': 'product_controller@likeProduct',
	'product/del': 'product_controller@delProduct',
	'product/user_fav': 'product_controller@favUser',

	'product/insert': 'product_controller@insertProduct',
	'product/detail': 'product_controller@getProductDetail',
	'product/edit': 'product_controller@editProduct',
	'product/update_forms': 'product_controller@updateProductForms',

	'admin/product_list': 'admin/admin_product_controller@getAdminProductList',
	'admin/product_insert': 'admin/admin_product_controller@insertProduct',
	'admin/product_detail': 'admin/admin_product_controller@getProductDetail',
	'admin/product_edit': 'admin/admin_product_controller@editProduct',
	'admin/product_update_forms': 'admin/admin_product_controller@updateProductForms',
	'admin/product_update_pic': 'admin/admin_product_controller@updateProductPic',
	'admin/product_update_content': 'admin/admin_product_controller@updateProductContent',
	'admin/product_del': 'admin/admin_product_controller@delProduct',
	'admin/product_sort': 'admin/admin_product_controller@sortProduct',
	'admin/product_vouch': 'admin/admin_product_controller@vouchProduct',
	'admin/product_good': 'admin/admin_product_controller@goodProduct',
	'admin/product_status': 'admin/admin_product_controller@statusProduct',



	// 分类 
	'cate/all_options': 'cate_controller@getAllCateOptions',

	'admin/cate1_list': 'admin/admin_cate_controller@getAdminCate1List',
	'admin/cate1_insert': 'admin/admin_cate_controller@insertCate1',
	'admin/cate1_del': 'admin/admin_cate_controller@delCate1',
	'admin/cate1_detail': 'admin/admin_cate_controller@getCate1Detail',
	'admin/cate1_edit': 'admin/admin_cate_controller@editCate1',
	'admin/cate1_status': 'admin/admin_cate_controller@statusCate1',
	'admin/cate1_sort': 'admin/admin_cate_controller@sortCate1',
	'admin/cate1_vouch': 'admin/admin_cate_controller@vouchCate1',
	'admin/cate1_update_forms': 'admin/admin_cate_controller@updateCate1Forms',
	'admin/cate1_update_obj': 'admin/admin_cate_controller@updateCate1Obj',

	'admin/cate2_list': 'admin/admin_cate_controller@getAdminCate2List',
	'admin/cate2_insert': 'admin/admin_cate_controller@insertCate2',
	'admin/cate2_del': 'admin/admin_cate_controller@delCate2',
	'admin/cate2_detail': 'admin/admin_cate_controller@getCate2Detail',
	'admin/cate2_edit': 'admin/admin_cate_controller@editCate2',
	'admin/cate2_status': 'admin/admin_cate_controller@statusCate2',
	'admin/cate2_sort': 'admin/admin_cate_controller@sortCate2',
	'admin/cate2_update_forms': 'admin/admin_cate_controller@updateCate2Forms',

	// 评论
	'comment/my_list': 'comment_controller@getMyCommentList',
	'comment/list': 'comment_controller@getCommentList',
	'comment/insert': 'comment_controller@insertComment',
	'comment/update_forms': 'comment_controller@updateCommentForms',
	'comment/del': 'comment_controller@delComment',
	'comment/like': 'comment_controller@likeComment',


}