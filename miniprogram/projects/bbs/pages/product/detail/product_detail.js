const cloudHelper = require('../../../../../helper/cloud_helper.js');
const pageHelper = require('../../../../../helper/page_helper.js');
const ProjectBiz = require('../../../biz/project_biz.js');
const PassportBiz = require('../../../../../comm/biz/passport_biz.js');
const CommentBiz = require('../../../biz/comment_biz.js');

Page({
	/**
	 * 页面的初始数据
	 */
	data: {
		isLoad: false,
	},

	/**
	 * 生命周期函数--监听页面加载
	 */
	onLoad: async function (options) {
		ProjectBiz.initPage(this);

		if (!pageHelper.getOptions(this, options)) return;

		if (options && options.isAdmin) {
			this.setData({ isAdmin: true });
		}
		else {
			this.setData({ isAdmin: false });
		}

		this._loadDetail(options);

	},

	_loadDetail: async function (options) {
		let id = this.data.id;
		if (!id) return;

		let params = {
			id,
			isAdmin: this.data.isAdmin
		};

		let opt = {
			title: 'bar'
		};
		let product = await cloudHelper.callCloudData('product/view', params, opt);
		if (!product) {
			this.setData({
				isLoad: null
			})
			return;
		}

		this.setData({
			isLoad: true,
			product,
		});

		// 处理用户头像
		this._processUserAvatars();
	},

	/**
	 * 处理用户头像，将云存储fileID转换为临时访问URL
	 */
	async _processUserAvatars() {
		try {
			const product = this.data.product;
			if (!product) return;

			// 处理产品作者头像
			if (product.user) {
				await cloudHelper.processUserAvatar(product.user);
			}

			// 处理评论列表中的用户头像
			if (product.commentList && Array.isArray(product.commentList)) {
				const processedCommentList = await cloudHelper.processUserAvatarsInList(product.commentList, 'user');
				product.commentList = processedCommentList;
			}

			// 更新页面数据
			this.setData({
				product: product
			});
		} catch (e) {
			console.error('处理用户头像失败:', e);
		}
	},

	bindLikeCommentTap: async function (e) {
		let idx = pageHelper.dataset(e, 'idx');
		let id = pageHelper.dataset(e, 'id');
		let list = this.data.product.commentList;

		await CommentBiz.likeComment(this, list, id, idx, 'product.commentList');
	},


	bindDelCommentTap: async function (e) {

		let commentId = pageHelper.dataset(e, 'id');
		await CommentBiz.delComment(this, commentId, 'product.commentList');

	},


	/**
	 * 生命周期函数--监听页面初次渲染完成
	 */
	onReady: function () { },

	/**
	 * 生命周期函数--监听页面显示
	 */
	onShow: function () {
		this.setData({
			nowUserId: PassportBiz.getUserId(),
		});
	},

	/**
	 * 生命周期函数--监听页面隐藏
	 */
	onHide: function () {

	},

	/**
	 * 生命周期函数--监听页面卸载
	 */
	onUnload: function () {

	},

	/**
	 * 页面相关事件处理函数--监听用户下拉动作
	 */
	onPullDownRefresh: function () {

	},

	/**
	 * 页面上拉触底事件的处理函数
	 */
	onReachBottom: function () {

	},

	/**
	 * 用户点击右上角分享
	 */
	onShareAppMessage: function () {

	},

	url: async function (e) {
		pageHelper.url(e, this);
	},

	bindLikeTap: async function (e) {
		await ProjectBiz.likeProduct(this, this.data.product._id, 'product');
	},

})