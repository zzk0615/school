/**
 * Notes: 论坛后台管理
 * Ver : CCMiniCloud Framework 2.0.1 ALL RIGHTS RESERVED BY vx0616z (wechat)
 * Date: 07-11 07:48:00 
 */

const BaseProjectAdminService = require('./base_project_admin_service.js');
const dataUtil = require('../../../../framework/utils/data_util.js');
const util = require('../../../../framework/utils/util.js');
const timeUtil = require('../../../../framework/utils/time_util.js');
const cloudUtil = require('../../../../framework/cloud/cloud_util.js');
const ProductModel = require('../../model/product_model.js');
const CommentModel = require('../../model/comment_model.js');
const Cate1Model = require('../../model/cate1_model.js');
const Cate2Model = require('../../model/cate2_model.js');
const UserModel = require('../../model/user_model.js');

class AdminProductService extends BaseProjectAdminService {

	async statUserProductCnt(userId) {
		let cnt = await ProductModel.count({ PRODUCT_USER_ID: userId, PRODUCT_STATUS: 1 });
		let now = timeUtil.time();
		
		// 尝试使用USER_ID更新用户统计
		let updateResult = await UserModel.edit({ USER_ID: userId }, { 
			USER_PRODUCT_CNT: cnt,
			USER_PRODUCT_TIME: now // 更新最近发帖时间
		});
		
		// 如果USER_ID更新失败，尝试使用USER_MINI_OPENID（兼容旧数据）
		if (!updateResult || updateResult.stats.updated === 0) {
			await UserModel.edit({ USER_MINI_OPENID: userId }, { 
				USER_PRODUCT_CNT: cnt,
				USER_PRODUCT_TIME: now // 更新最近发帖时间
			});
		}
		
		return cnt;
	}

	async statCate1Cnt(id) {
		let cnt = await ProductModel.count({ PRODUCT_CATE_ID: id, PRODUCT_STATUS: 1 });
		await Cate1Model.edit(id, { CATE1_CNT: cnt });
		return cnt;
	}

	async statCate2Cnt(id) {
		let cnt = await ProductModel.count({ PRODUCT_CATE2_ID: id, PRODUCT_STATUS: 1 });
		await Cate2Model.edit(id, { CATE2_CNT: cnt });
		return cnt;
	}

	/**添加*/
	async insertProduct(userId, {
		title,
		cateId, //分类 
		cateName,
		order,
		status,
		forms
	}) {

		console.log('=== AdminProductService.insertProduct 开始 ===');
		console.log('userId:', userId);
		console.log('title:', title);
		console.log('cateId:', cateId);
		console.log('cateName:', cateName);
		console.log('order:', order);
		console.log('status:', status);
		console.log('forms:', forms);

// 解析用户ID
let actualUserId = userId;
let openId = userId;

// 如果userId包含^^^，说明是openId格式，格式为 PID^^^openId
if (userId && userId.includes('^^^')) {
  let parts = userId.split('^^^');
  if (parts.length === 2) {
    openId = parts[1]; // 提取真正的openId
    // 使用openId查找用户的_id
    let user = await UserModel.getOne({ USER_MINI_OPENID: userId }, '_id');
    if (user && user._id) {
      actualUserId = user._id; // 使用用户的_id作为业务ID
    } else {
      actualUserId = openId; // 如果找不到用户，回退到使用openId
    }
  }
}

// 确保actualUserId不为空
if (!actualUserId) {
  // 如果仍然为空，尝试从其他地方获取（例如，如果服务层有访问云函数上下文的方法）
  // 这里需要根据您的框架实现来获取真实的用户ID
  console.error('用户ID为空，无法创建帖子');
  throw new Error('用户身份验证失败');
}
		// 在处理分类ID之前，过滤掉null值
let filteredCateId = cateId.filter(id => id !== null);
let filteredCateName = cateName.filter(name => name !== null);
		let data = {
      PRODUCT_TITLE: title,
      PRODUCT_CATE_ID: filteredCateId, // 使用过滤后的分类ID
      PRODUCT_CATE_NAME: filteredCateName, // 使用过滤后的分类名称
			PRODUCT_ORDER: order,
			PRODUCT_STATUS: status || 1,
			PRODUCT_FORMS: forms,
			PRODUCT_OBJ: dataUtil.dbForms2Obj(forms),
			PRODUCT_USER_ID: actualUserId,
			PRODUCT_METHOD: actualUserId ? 1 : 0, // 用户发布为1，管理员发布为0 // 用户发布为1，管理员发布为0
			PRODUCT_VIEW_CNT: 0,
			PRODUCT_LIKE_CNT: 0,
			PRODUCT_FAV_CNT: 0,
			PRODUCT_COMMENT_CNT: 0,
			PRODUCT_GOOD: 0,
			PRODUCT_VOUCH: 0
		};

		console.log('=== 准备插入数据 ===');
		console.log('data:', data);
		console.log('=== PRODUCT_METHOD 设置 ===');
		console.log('原始userId:', userId);
		console.log('实际userId:', actualUserId);
		console.log('openId:', openId);
		console.log('this._token:', this._token);
		console.log('PRODUCT_METHOD:', data.PRODUCT_METHOD);
		console.log('actualUserId ? 1 : 0:', actualUserId ? 1 : 0);
		console.log('actualUserId类型:', typeof actualUserId);
		console.log('actualUserId长度:', actualUserId ? actualUserId.length : 0);

		console.log('=== 开始插入数据库 ===');
		console.log('插入前的data:', JSON.stringify(data, null, 2));
		let id = await ProductModel.insert(data);
		console.log('=== 数据库插入完成 ===');
		console.log('插入的ID:', id);
		
		// 验证插入的数据
		let insertedProduct = await ProductModel.getOne({ _id: id }, 'PRODUCT_METHOD,PRODUCT_USER_ID');
		console.log('=== 验证插入的数据 ===');
		console.log('插入后的PRODUCT_METHOD:', insertedProduct.PRODUCT_METHOD);
		console.log('插入后的PRODUCT_USER_ID:', insertedProduct.PRODUCT_USER_ID);

		// 统计分类数量
		if (cateId && cateId.length > 0) {
			console.log('=== 开始统计分类数量 ===');
			await this.statCate1Cnt(cateId[0]);
			if (cateId.length > 1) {
				await this.statCate2Cnt(cateId[1]);
			}
			console.log('=== 分类数量统计完成 ===');
		}

		// 更新用户发帖统计
		if (actualUserId) {
			console.log('=== 开始更新用户发帖统计 ===');
			console.log('使用actualUserId更新统计:', actualUserId);
			await this.statUserProductCnt(actualUserId);
			console.log('=== 用户发帖统计更新完成 ===');
		}

		console.log('=== AdminProductService.insertProduct 完成 ===');
		return { id };
	}

	/**删除数据 */
	async delProduct(id) {
		let product = await ProductModel.getOne(id);
		if (!product) return;

		// 异步处理 新旧文件
		cloudUtil.handlerCloudFilesForForms(product.PRODUCT_FORMS, []);

		await ProductModel.del(id);

		// 统计分类数量
		if (product.PRODUCT_CATE_ID && product.PRODUCT_CATE_ID.length > 0) {
			await this.statCate1Cnt(product.PRODUCT_CATE_ID[0]);
			if (product.PRODUCT_CATE_ID.length > 1) {
				await this.statCate2Cnt(product.PRODUCT_CATE_ID[1]);
			}
		}

		// 统计用户产品数量
		if (product.PRODUCT_USER_ID) {
			await this.statUserProductCnt(product.PRODUCT_USER_ID);
		}
	}

	/**获取信息 */
	async getProductDetail(id) {
		let fields = '*';

		let where = {
			_id: id
		}
		let product = await ProductModel.getOne(where, fields);
		if (!product) return null;

		// 如果是用户发布的帖子，获取用户信息
		if (product.PRODUCT_METHOD === 1 && product.PRODUCT_USER_ID) {
			// 现在PRODUCT_USER_ID存储的是用户的_id，直接查找
			let user = await UserModel.getOne({ _id: product.PRODUCT_USER_ID }, 'USER_NAME,USER_PIC');
			if (user) {
				product.user = user;
			} else {
				// 如果找不到，尝试使用PRODUCT_USER_ID作为USER_ID查找用户（兼容旧数据）
				user = await UserModel.getOne({ USER_ID: product.PRODUCT_USER_ID }, 'USER_NAME,USER_PIC');
				if (user) {
					product.user = user;
				} else {
					// 如果还是找不到，尝试使用PRODUCT_USER_ID作为USER_MINI_OPENID查找用户（兼容更旧的数据）
					user = await UserModel.getOne({ USER_MINI_OPENID: product.PRODUCT_USER_ID }, 'USER_NAME,USER_PIC');
					if (user) {
						product.user = user;
					}
				}
			}
		}

		return product;
	}

	// 更新forms信息
	async updateProductForms({
		id,
		hasImageForms
	}) {
		await ProductModel.editForms(id, 'PRODUCT_FORMS', 'PRODUCT_OBJ', hasImageForms);
	}


	/**更新数据 */
	async editProduct(userId, {
		id,
		title,
		status,
		cateId, //分类 
		cateName,
		order,
		forms
	}) {

		let data = {
			PRODUCT_TITLE: title,
			PRODUCT_CATE_ID: cateId,
			PRODUCT_CATE_NAME: cateName,
			PRODUCT_ORDER: order,
			PRODUCT_FORMS: forms,
			PRODUCT_OBJ: dataUtil.dbForms2Obj(forms)
		};

		if (status !== undefined) data.PRODUCT_STATUS = status;

		await ProductModel.edit(id, data);

		// 统计分类数量
		if (cateId && cateId.length > 0) {
			await this.statCate1Cnt(cateId[0]);
			if (cateId.length > 1) {
				await this.statCate2Cnt(cateId[1]);
			}
		}

		return { id };
	}

	/**取得分页列表 */
	async getAdminProductList({
		search, // 搜索条件
		sortType, // 搜索菜单
		sortVal, // 搜索菜单
		orderBy, // 排序
		whereEx, //附加查询条件
		page,
		size,
		isTotal = true,
		oldTotal
	}) {

		orderBy = orderBy || {
			'PRODUCT_ORDER': 'asc',
			'PRODUCT_ADD_TIME': 'desc'
		};
		let fields = 'PRODUCT_GOOD,PRODUCT_PIC,PRODUCT_USER_ID,PRODUCT_METHOD,PRODUCT_VIEW_CNT,PRODUCT_LIKE_CNT,PRODUCT_FAV_CNT,PRODUCT_COMMENT_CNT,PRODUCT_CATE_NAME,PRODUCT_TITLE,PRODUCT_CATE_ID,PRODUCT_CATE_NAME,PRODUCT_EDIT_TIME,PRODUCT_ADD_TIME,PRODUCT_ORDER,PRODUCT_STATUS,PRODUCT_CATE2_NAME,PRODUCT_VOUCH,PRODUCT_QR,user.USER_NAME';

		let where = {};
		where.and = {
			_pid: this.getProjectId() //复杂的查询在此处标注PID
		};

		if (util.isDefined(search) && search) {
			where.or = [
				{ PRODUCT_TITLE: ['like', search] },
				{ PRODUCT_CATE_NAME: ['like', search] },
			];

		} else if (sortType && util.isDefined(sortVal)) {
			// 搜索菜单
			switch (sortType) {
				case 'cateId': {
					where.and.PRODUCT_CATE_ID = String(sortVal);
					break;
				}
				case 'method': {
					where.and.PRODUCT_METHOD = Number(sortVal);
					break;
				}
				case 'status': {
					where.and.PRODUCT_STATUS = Number(sortVal);
					break;
				}
				case 'vouch': {
					where.and.PRODUCT_VOUCH = 1;
					break;
				}
				case 'top': {
					where.and.PRODUCT_ORDER = 0;
					break;
				}
				case 'good': {
					where.and.PRODUCT_GOOD = 1;
					break;
				}
				case 'sort': {
					orderBy = this.fmtOrderBySort(sortVal, 'PRODUCT_ADD_TIME');
					break;
				}

			}
		}


		let UserModel = require('../../model/user_model.js');
		let joinParams = {
			from: UserModel.CL,
			localField: 'PRODUCT_USER_ID',
			foreignField: '_id',
			as: 'user',
		};

		let ret = await ProductModel.getListJoin(joinParams, where, fields, orderBy, page, size, isTotal, oldTotal);

		const CateService = require('../cate_service.js');
		let cateService = new CateService();
		ret.cateList = await cateService.getAllCateOptions();

		return ret;
	}

	/**修改状态 */
	async statusProduct(id, status) {
		await ProductModel.edit(id, { PRODUCT_STATUS: status });
	}

	/**置顶与排序设定 */
	async sortProduct(id, sort) {
		await ProductModel.edit(id, { PRODUCT_ORDER: sort });
	}

	async goodProduct(id, good) {
		await ProductModel.edit(id, { PRODUCT_GOOD: good });
	}

	async vouchProduct(id, vouch) {
		await ProductModel.edit(id, { PRODUCT_VOUCH: vouch });
	}
}

module.exports = AdminProductService;