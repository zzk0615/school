const pageHelper = require('../../../helper/page_helper.js');
const contentCheckHelper = require('../../../helper/content_check_helper.js');
const setting = require('../../../setting/setting.js');

Component({
	options: {
		addGlobalClass: true
	},
	
	/**
	 * 组件的属性列表
	 */
	properties: {
		imgList: {
			type: Array,
			value: []

		},
		imgMax: {
			type: Number,
			value: 4,
		},
		title: {
			type: String,
			value: '图片上传',
		},
		must: { //是否必填
			type: Boolean,
			value: true,
		},
		isCheck: { //是否做图片内容校验
			type: Boolean,
			value: true,
		},
		isShowNo: { //是否显示序号
			type: Boolean,
			value: false,
		},
		imgUploadSize: { //图片最大大小
			type: Number,
			value: setting.IMG_UPLOAD_SIZE,
		},
		isShowSize: { //是否提示图片尺寸
			type: Boolean,
			value: true,
		}
	},

	observers: {
		'imgList': function () {
			this._refreshDisplayImgList();
		}
	},

	/**
	 * 组件的初始数据
	 */
	data: {
		// 原始值用于提交，displayImgList仅用于展示（将cloud://文件ID转为临时URL）
		displayImgList: []
	},


	/**
	 * 生命周期方法
	 */
	lifetimes: {
		attached: function () {

		},

		ready: function () {
			this._refreshDisplayImgList();
		},
		detached: function () {
			// 在组件实例被从页面节点树移除时执行
		},
	},

	/**
	 * 组件的方法列表
	 */
	methods: {
		async _refreshDisplayImgList() {
			try {
				console.log('=== _refreshDisplayImgList 开始 ===');
				console.log('原始imgList:', this.data.imgList);
				
				const list = Array.isArray(this.data.imgList) ? this.data.imgList.slice() : [];
				const cloudIds = [];
				const cloudIdx = [];
				for (let i = 0; i < list.length; i++) {
					const v = list[i];
					console.log(`检查第${i}个图片URL:`, v);
					if (typeof v === 'string' && v.indexOf('cloud://') === 0) {
						console.log(`第${i}个是云存储URL:`, v);
						cloudIds.push(v);
						cloudIdx.push(i);
					} else if (typeof v === 'string' && v.includes('/projects/bbs/pages/')) {
						console.error(`第${i}个包含错误的前缀:`, v);
						// 移除错误的前缀
						const correctedUrl = v.replace('/projects/bbs/pages/default/index/', '');
						console.log(`修正后的URL:`, correctedUrl);
						list[i] = correctedUrl;
						if (correctedUrl.indexOf('cloud://') === 0) {
							cloudIds.push(correctedUrl);
							cloudIdx.push(i);
						}
					}
				}
				
				console.log('需要转换的cloudIds:', cloudIds);
				
				if (cloudIds.length > 0) {
					const res = await wx.cloud.getTempFileURL({ fileList: cloudIds });
					console.log('云函数返回结果:', res);
					const urls = (res && res.fileList) ? res.fileList.map(it => it.tempFileURL || '') : [];
					console.log('转换后的URLs:', urls);
					for (let j = 0; j < cloudIdx.length; j++) {
						list[cloudIdx[j]] = urls[j] || list[cloudIdx[j]];
					}
				}
				
				console.log('最终的displayImgList:', list);
				this.setData({ displayImgList: list });
			} catch (e) {
				console.error('_refreshDisplayImgList 错误:', e);
				this.setData({ displayImgList: Array.isArray(this.data.imgList) ? this.data.imgList : [] });
			}
		},
		/**
		 * 选择上传图片 
		 */
		bindChooseImgTap: function (e) {
			wx.chooseMedia({
				count: this.data.imgMax - this.data.imgList.length, //默认9
				mediaType: ['image'],
				sizeType: ['compressed'], //可以指定是原图还是压缩图，默认二者都有
				sourceType: ['album', 'camera'], //从相册选择
				success: async (res) => {
					 

					for (let k = 0; k < res.tempFiles.length; k++) {
						let size = res.tempFiles[k].size;
						let path = res.tempFiles[k].tempFilePath;
						if (!contentCheckHelper.imgTypeCheck(path)) {
							wx.hideLoading();
							return pageHelper.showNoneToast('只能上传png、jpg、jpeg格式', 3000);
						}

						let imageMaxSize = 1024 * 1000 * this.data.imgUploadSize;
						if (!contentCheckHelper.imgSizeCheck(size, imageMaxSize)) {
							wx.hideLoading();
							return pageHelper.showNoneToast('单张图片大小不能超过 ' + this.data.imgUploadSize + 'M', 3000);
						}


						//  读取文件流，云校验 
						//let imgData = wx.getFileSystemManager().readFileSync(path, 'base64');

						//console.log('imgData size=' + imgData.length);

						if (this.data.isCheck) {
							let check = await contentCheckHelper.imgCheck(path);
							if (!check) {
								wx.hideLoading();
								return pageHelper.showNoneToast('存在不合适的图片, 已屏蔽', 3000);
							}
						}


						this.setData({
							imgList: this.data.imgList.concat(path)
						});
						// 触发父级更新，同时刷新展示列表
						this.triggerEvent('upload', this.data.imgList);
						this._refreshDisplayImgList();

					}

				}
			});
		},

		bindPreviewImgTap: function (e) {
			wx.previewImage({
				urls: this.data.displayImgList,
				current: e.currentTarget.dataset.url
			});
		},

		/**
		 * 	删除图片 
		 */
		catchDelImgTap: function (e) {
			let that = this;
			let callback = function () {
				that.data.imgList.splice(e.currentTarget.dataset.index, 1);
				that.setData({
					imgList: that.data.imgList
				});
				that._refreshDisplayImgList();
				that.triggerEvent('upload', that.data.imgList);
			}
			pageHelper.showConfirm('确定要删除该图片吗？', callback);
		},

	}
})