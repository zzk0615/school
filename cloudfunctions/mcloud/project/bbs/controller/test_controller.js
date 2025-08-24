/**
 * Notes: 测试控制器
 * Ver : CCMiniCloud Framework 2.0.1 ALL RIGHTS RESERVED BY vx0616z (wechat)
 * Date: 12-19 04:00:00 
 */

const BaseProjectController = require('./base_project_controller.js');
const ProductModel = require('../model/product_model.js');
const cloudBase = require('../../../framework/cloud/cloud_base.js');

class TestController extends BaseProjectController {

	async test() {
		return {
			message: '测试成功',
			timestamp: new Date().toISOString(),
			userId: this._userId,
			PID: this._PID
		};
	}

	async dbCheck() {
		try {
			console.log('=== 开始数据库连接测试 ===');
			
			// 测试数据库连接
			const cloud = cloudBase.getCloud();
			const db = cloud.database();
			
			console.log('=== 测试集合是否存在 ===');
			// 检查product集合是否存在
			const collections = await db.listCollections();
			console.log('所有集合:', collections);
			
			// 尝试查询product集合
			const productCount = await ProductModel.count({});
			console.log('product集合记录数:', productCount);
			
			// 检查数据库配置
			const config = require('../../../config/config.js');
			console.log('数据库配置:', {
				CLOUD_ID: config.CLOUD_ID,
				COLLECTION_PRFIX: config.COLLECTION_PRFIX,
				IS_DEMO: config.IS_DEMO
			});
			
			console.log('=== 数据库连接测试完成 ===');
			
			return {
				success: true,
				message: '数据库连接正常',
				collections: collections,
				productCount: productCount,
				config: {
					CLOUD_ID: config.CLOUD_ID,
					COLLECTION_PRFIX: config.COLLECTION_PRFIX,
					IS_DEMO: config.IS_DEMO
				}
			};
			
		} catch (error) {
			console.error('=== 数据库连接测试失败 ===');
			console.error('错误信息:', error);
			
			return {
				success: false,
				message: '数据库连接失败',
				error: error.message,
				stack: error.stack
			};
		}
	}
}

module.exports = TestController; 