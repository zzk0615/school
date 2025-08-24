const pageHelper = require('../../../helper/page_helper');
const cloudHelper = require('../../../helper/cloud_helper.js');
const cacheHelper = require('../../../helper/cache_helper.js');
const timeHelper = require('../../../helper/time_helper.js');

// 内嵌FavBiz功能
class FavBiz {
	static async isFav(that, oid, type = '') {
		if (!oid) return;

		that.setData({
			isFav: -1
		});

		// 异步获取是否收藏
		let params = {
			oid,
			type
		};
		cloudHelper.callCloudSumbit('fav/is_fav', params, { title: 'bar' }).then(result => {
			that.setData({
				isFav: result.data.isFav
			});
		}).catch(error => { })
	}

	static async updateFav(that, oid, isFav, type, title) {
		let path = pageHelper.getCurrentPageUrlWithArgs();
		if (!oid || !path || !title || !type) return;

		let params = {
			oid,
			title,
			type,
			path
		}
		let opts = {
			title: (isFav == 0) ? '收藏中' : '取消中'
		}
		try {
			let result = await cloudHelper.callCloudSumbit('fav/update', params, opts);
			that.setData({
				isFav: result.data.isFav,
			});
		} catch (e) {
			console.log(e);
		}
	}
}

// 内嵌FootBiz功能
class FootBiz {
	static addFoot(type, title, size = 60, expire = 86400 * 365 * 3) {
		let path = pageHelper.getCurrentPageUrlWithArgs();
		if (!path || !title || !type) return [];

		let foot = cacheHelper.get('CACHE_FOOT', []);

		//查询是否存在 并删除
		for (let k = 0; k < foot.length; k++) {
			if (path == foot[k].path)
				foot.splice(k, 1);
		}

		// 加到头部
		let val = {
			path,
			type,
			title,
			time: timeHelper.time()
		}
		foot.unshift(val);

		// 判断个数， 多的删除
		if (foot.length > size)
			foot.splice(foot.length - 1, 1);

		// 存缓存
		cacheHelper.set('CACHE_FOOT', foot, expire);

		return foot;
	}
}

// 内嵌poster配置函数
async function configPoster({
	cover,
	title,
	desc,
	qr,
    bg = '',
    user = '',
    avatar = '' //头像
}) {
	if (cover && cover.startsWith('cloud'))
		cover = await cloudHelper.getTempFileURLOne(cover);

	if (qr && qr.startsWith('cloud'))
		qr = await cloudHelper.getTempFileURLOne(qr);

    if (avatar && avatar.startsWith('cloud'))
        avatar = await cloudHelper.getTempFileURLOne(avatar);

	let posterConfig = {
		width: 480, // rpx
		height: 650,
		backgroundColor: '#eeeeee'
	};
	if (bg) posterConfig.backgroundColor = bg;

	let blocks = [];
	blocks = [{
		x: 30,
		y: 30,
		backgroundColor: '#ffffff',
		width: 420,
		height: 590,
		borderRadius: 20
	}];

	let texts = [];
	texts = [{
		x: 50,
		y: 350,
		text: title,
		width: 360,
		lineNum: 2,
		lineHeight: 40,
		fontSize: 26,
		color: '#000000',
		textAlign: 'left',
		zIndex: 9999
	},
	{
		x: 55,
		y: 510,
		text: '长按识别小程序码',
		fontSize: 18,
		color: '#aaaaaa',
		zIndex: 9999
	}, {
		x: 55,
		y: 540,
		text: desc,
		fontSize: 18,
		color: '#aaaaaa',
		zIndex: 9999
	}];

    if (user) {
        texts.push({
            x: 55,
            y: 480,
            text: user,
            fontSize: 18,
            color: bg,
            zIndex: 9999
        });
    }

	let images = [];
	if (cover) {
		images.push({ // 底图
			x: 40,
			y: 40,
			url: cover,
			width: 400,
			height: 260,
			zIndex: 999
		});
	}

	if (qr) {
		images.push({ // 小程序码
			x: 310,
			y: 460,
			url: qr,
			width: 120,
			height: 120
		});
	}

    if (avatar) {
        images.push({ // 头像
            x: 343,
            y: 493,
            url: avatar,
            width: 54,
            height: 54,
            borderRadius: 54
        });
    }

	posterConfig.texts = texts;
	posterConfig.blocks = blocks
	posterConfig.images = images;

	return posterConfig;
}

Component({
	options: {
		addGlobalClass: true
	},

	/**
	 * 组件的属性列表
	 */
	properties: {
		mode: {
			type: String,
			value: 'mode1'
		},
		oid: {
			type: String,
			value: ''
		},
		cate: { //分类中文名
			type: String,
			value: ''
		},
		type: { //分类  有值时业务存储到type对应的表里，无值时存储到fav表
			type: String,
			value: ''
		},
		title: {
			type: String,
			value: ''
		},
		cover: {
			type: String,
			value: ''
		},
		desc: {
			type: String,
			value: '查看详情'
		},
		qr: {
			type: String,
			value: ''
		},
        user: {
            type: String,
            value: ''
        },
        avatar: {
            type: String,
            value: ''
        },
		bg: {
			type: String,
			value: ''
		},
		color: {
			type: String,
			value: ''
		},
		tag: {
			type: String, //小角标
			value: ''
		},
		doFav: {
			type: Boolean,
			value: true
		},
		doFoot: {
			type: Boolean,
			value: true
		},
		doShare: {
			type: Boolean,
			value: true
		},
		doHome: {
			type: Boolean,
			value: true
		},
		homeUrl: {
			type: String,
			value: ''
		},
		doPoster: {
			type: Boolean,
			value: true
		},
		doTop: {
			type: Boolean,
			value: true
		},
		doSlot: {
			type: Boolean,
			value: false
		},
		topBtnBottom: {
			type: Number,
			value: 190
		},
		topBtnShow: {
			type: Boolean,
			value: false
		},
	},

	/**
	 * 组件的初始数据
	 */
	data: {
		isFav: -1,
		showPoster: false,
		posterConfig: null,
	},

	lifetimes: {
		created: function () {

		},
		attached: function () {

		},
		ready: async function () {
			if (!this.data.oid || !this.data.title) return;

			if (this.data.doFav) {
				if (this.data.type)
					FavBiz.isFav(this, this.data.oid, this.data.type);
				else
					FavBiz.isFav(this, this.data.oid, this.data.cate);
			}

			if (this.data.doFoot) {
				FootBiz.addFoot(this.data.cate, this.data.title);
			}

			if (this.data.doShare) {

				let posterConfig = await configPoster({
					cover: this.data.cover,
					title: this.data.title,
					desc: this.data.desc,
					qr: this.data.qr,
                    bg: this.data.bg,
                    user: this.data.user,
                    avatar: this.data.avatar
				})
				this.setData({
					posterConfig
				});

			}
		},
		move: function () {

		},
		detached: function () {

		},
	},

	/**
	 * 组件的方法列表
	 */
	methods: {
		bindShareTap: function () {
			this.setData({
				showPoster: true
			});
		},
		bindFavTap: async function () {
			if (this.data.isFav == -1) return;
			
			if (this.data.type)
				await FavBiz.updateFav(this, this.data.oid, this.data.isFav, this.data.type, this.data.title);
			else
			await FavBiz.updateFav(this, this.data.oid, this.data.isFav, this.data.cate, this.data.title);
		},
		url: function (e) {
			pageHelper.url(e, this);
		},
		bindHomeTap: function (e) {
			let url = this.data.homeUrl;
			if (!url)
				url = pageHelper.fmtURLByPID('/pages/default/index/default_index');

			wx.reLaunch({ url });
		}, 
		top: function (e) {
			// 回页首事件
			pageHelper.top();
		} 
	}
})