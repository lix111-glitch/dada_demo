
// 🔥🔥🔥 Supabase 初始�?const supabaseUrl = "https://ymshpplvuimawjgomiax.supabase.co";
const supabaseKey = "sb_publishable_-cmwfAVazecOCzjo8OYJuQ_UXZ4UokA";

const supabaseClient = window.supabase.createClient(supabaseUrl, supabaseKey);

// 🔥 从数据库获取活动数据
async function fetchActivitiesFromDatabase() {
  try {
    console.log('开始查�?activities �?..');

    const { data, error } = await supabaseClient
      .from('activities')
      .select('*')
      .order('created_at', { ascending: false });

    console.log('Supabase 返回 data:', data);
    console.log('Supabase 返回 error:', error);

    if (error) {
      console.error('activities 表查询失�?);
      console.error('error 对象:', error);
      console.error('message:', error.message);
      console.error('details:', error.details);
      console.error('hint:', error.hint);
      console.error('code:', error.code);
      return [];
    }

    if (!data || data.length === 0) {
      console.warn('activities 表查询成功，但当前没有数�?);
      return [];
    }

    console.log('activities 表查询成功，数据条数:', data.length);

    return normalizeActivities(data);
  } catch (err) {
    console.error('fetchActivitiesFromDatabase 捕获到异�?', err);
    return [];
  }
}

// 🔥 页面初始�?async function initializeApp() {
  try {
    // 从数据库获取活动数据
    const activitiesData = await fetchActivitiesFromDatabase();

    // 如果数据库没有数据，使用默认数据
    if (activitiesData.length === 0) {
      console.log('数据库无数据，使用默认数�?);
      return defaultActivities;
    }

    return activitiesData;
  } catch (error) {
    console.error('初始化应用失�?', error);
    return defaultActivities;
  }
}

// 页面加载时初始化
window.onload = async function() {
  try {
    // 1. 先从数据库获取活动数�?    const dbActivities = await initializeApp();

    // 2. �?localStorage 加载数据
    const loaded = loadFromLocalStorage();

    // 3. 合并数据：优先使�?localStorage 中的数据，如果没有则使用数据库数�?    publishedActivities = loaded.publishedActivities || [];
    appliedActivities = loaded.appliedActivities || [];
    activities = loaded.activities && loaded.activities.length > 0
        ? normalizeActivities(loaded.activities)
        : normalizeActivities(dbActivities);

    if ((!loaded.activities || loaded.activities.length === 0) && activities.length > 0) {
        saveToLocalStorage();
    }

    // 4. 渲染页面
    renderFeaturedActivities();
    renderActivities(activities);
  } catch (error) {
    console.error('初始化失�?', error);
    // 出错时使用默认数�?    activities = normalizeActivities(defaultActivities);
    appliedActivities = [];
    publishedActivities = [];
    renderFeaturedActivities();
    renderActivities(activities);
  }
};
        // ==================== 默认模拟数据 ====================
        const defaultActivities = [
            {
                id: 1,
                title: "周末羽毛球约�?,
                type: "羽毛�?,
                category: "SPORTS",
                city: "北京",
                location: "朝阳体育�?,
                date: "4�?�?,
                dateDisplay: "2024-04-06",
                time: "14:00-16:00",
                maxParticipants: 4,
                currentParticipants: 2,
                participants: ["小王", "小李"],
                description: "周末约羽毛球，水平不限，场地费AA制约20�?人。自带球拍更好，没有的话可以借用�?,
                fee: "场地费AA制，�?0�?�?,
                image: "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=600&h=400&fit=crop",
                featured: true
            },
            {
                id: 2,
                title: "故宫一日游",
                type: "文化�?,
                category: "OUTDOOR",
                city: "北京",
                location: "故宫博物�?,
                date: "4�?�?,
                dateDisplay: "2024-04-07",
                time: "09:00-17:00",
                maxParticipants: 6,
                currentParticipants: 4,
                participants: ["阿明", "小红", "小张", "小刘"],
                description: "一起去故宫逛逛，感受历史文化。门票自理，午餐一起在故宫餐厅吃�?,
                fee: "门票自理",
                image: "https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=600&h=400&fit=crop",
                featured: true
            },
            {
                id: 3,
                title: "咖啡下午�?,
                type: "咖啡聊天",
                category: "LEISURE",
                city: "上海",
                location: "星巴克（南京西路店）",
                date: "4�?�?,
                dateDisplay: "2024-04-06",
                time: "15:00-17:00",
                maxParticipants: 4,
                currentParticipants: 1,
                participants: ["小林"],
                description: "找个安静的地方喝杯咖啡，聊聊天。各自点单，认识新朋友！",
                fee: "各自点单",
                image: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=600&h=400&fit=crop",
                featured: true
            },
            {
                id: 4,
                title: "跑步晨练",
                type: "夜跑",
                category: "SPORTS",
                city: "上海",
                location: "世纪公园",
                date: "4�?�?,
                dateDisplay: "2024-04-07",
                time: "19:00-20:30",
                maxParticipants: 10,
                currentParticipants: 5,
                participants: ["阿杰", "小美", "大强", "小芳", "阿龙"],
                description: "一起夜跑锻炼身体，配�?-7分钟/公里，适合有一定跑步基础的朋友�?,
                fee: "免费",
                image: "https://images.unsplash.com/photo-1571008887538-b36bb32f4571?w=600&h=400&fit=crop",
                featured: false
            },
            {
                id: 5,
                title: "周末爬山",
                type: "香山登山",
                category: "OUTDOOR",
                city: "北京",
                location: "香山公园",
                date: "4�?3�?,
                dateDisplay: "2024-04-13",
                time: "08:00-14:00",
                maxParticipants: 8,
                currentParticipants: 3,
                participants: ["大山", "小水", "阿峰"],
                description: "春天爬山赏花，全程约3小时。自带水和干粮，注意防晒�?,
                fee: "门票自理",
                image: "https://images.unsplash.com/photo-1551632811-561732d1e306?w=600&h=400&fit=crop",
                featured: false
            },
            {
                id: 6,
                title: "电影之夜",
                type: "看电�?,
                category: "LEISURE",
                city: "广州",
                location: "正佳影城",
                date: "4�?�?,
                dateDisplay: "2024-04-06",
                time: "19:30-22:00",
                maxParticipants: 4,
                currentParticipants: 2,
                participants: ["小影", "阿剧"],
                description: "新上的科幻片《星际穿越》重映，一起去看吧�?,
                fee: "门票AA�?,
                image: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=600&h=400&fit=crop",
                featured: false
            },
            {
                id: 7,
                title: "网球对练",
                type: "网球",
                category: "SPORTS",
                city: "深圳",
                location: "湾畔网球�?,
                date: "4�?�?,
                dateDisplay: "2024-04-07",
                time: "10:00-12:00",
                maxParticipants: 4,
                currentParticipants: 1,
                participants: ["阿网"],
                description: "约人打网球，中高级水平最好，初学者也可以来练习�?,
                fee: "场地费AA制，�?0�?�?,
                image: "https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=600&h=400&fit=crop&auto=format",
                featured: false
            },
            {
                id: 8,
                title: "海边烧烤",
                type: "烧烤聚会",
                category: "OUTDOOR",
                city: "深圳",
                location: "深圳湾公�?,
                date: "4�?3�?,
                dateDisplay: "2024-04-13",
                time: "16:00-20:00",
                maxParticipants: 10,
                currentParticipants: 6,
                participants: ["阿海", "小烤", "大烧", "小聚", "阿美", "小明"],
                description: "海边烧烤聚会，自带食材和工具，人多更热闹�?,
                fee: "食材AA�?,
                image: "https://images.unsplash.com/photo-1529543544277-ea0a51ce7b59?w=600&h=400&fit=crop",
                featured: false
            }
        ];

        // ==================== localStorage 持久�?====================
        const STORAGE_KEYS = {
            ACTIVITIES: 'dazi_activities',
            APPLIED: 'dazi_applied',
            PUBLISHED: 'dazi_published'
        };

        // 保存数据�?localStorage
        function normalizeActivity(activity = {}) {
            const id = activity.id || 0;
            const dateValue = activity.dateDisplay || activity.date_display || activity.date || '';
            const maxParticipants = Number(activity.maxParticipants ?? activity.max_participants ?? 0);
            const currentParticipants = Number(activity.currentParticipants ?? activity.current_participants ?? 0);
            const participants = Array.isArray(activity.participants) ? [...activity.participants] : [];
            const isMine = publishedActivities.includes(id);
            const isApplied = appliedActivities.includes(id);

            if ((isMine || isApplied) && !participants.includes('\u6211')) {
                participants.unshift('\u6211');
            }

            return {
                id,
                title: activity.title || '',
                type: activity.type || '',
                category: activity.category || '',
                city: activity.city || '',
                location: activity.location || '',
                date: dateValue,
                dateDisplay: dateValue,
                time: activity.time || '',
                maxParticipants,
                currentParticipants,
                description: activity.description || '',
                fee: activity.fee || '',
                image: activity.image || activity.image_url || '',
                featured: Boolean(activity.featured),
                participants,
                createdByMe: Boolean(activity.createdByMe || activity.created_by_me || isMine)
            };
        }

        function normalizeActivities(list) {
            if (!Array.isArray(list)) return [];
            return list.map(normalizeActivity);
        }

        function saveToLocalStorage() {
            try {
                localStorage.setItem(STORAGE_KEYS.ACTIVITIES, JSON.stringify(normalizeActivities(activities)));
                localStorage.setItem(STORAGE_KEYS.APPLIED, JSON.stringify([...new Set(appliedActivities)]));
                localStorage.setItem(STORAGE_KEYS.PUBLISHED, JSON.stringify([...new Set(publishedActivities)]));
            } catch (e) {
                console.error('保存�?localStorage 失败:', e);
            }
        }

        // �?localStorage 读取数据
        function loadFromLocalStorage() {
            try {
                const savedActivities = localStorage.getItem(STORAGE_KEYS.ACTIVITIES);
                const savedApplied = localStorage.getItem(STORAGE_KEYS.APPLIED);
                const savedPublished = localStorage.getItem(STORAGE_KEYS.PUBLISHED);

                let loadedActivities = defaultActivities;
                let loadedApplied = [];
                let loadedPublished = [];

                if (savedActivities) {
                    loadedActivities = normalizeActivities(JSON.parse(savedActivities));
                }

                if (savedApplied) {
                    loadedApplied = JSON.parse(savedApplied);
                }

                if (savedPublished) {
                    loadedPublished = JSON.parse(savedPublished);
                }

                return {
                    activities: loadedActivities,
                    appliedActivities: Array.isArray(loadedApplied) ? loadedApplied : [],
                    publishedActivities: Array.isArray(loadedPublished) ? loadedPublished : []
                };
            } catch (e) {
                console.error('�?localStorage 读取失败:', e);
                return { activities: normalizeActivities(defaultActivities), appliedActivities: [], publishedActivities: [] };
            }
        }

        // ==================== 数据初始�?====================
        let activities;
        let appliedActivities = [];
        let publishedActivities = [];
        // 当前分类
        let currentCategory = '';
        // 当前查看的活动ID
        let currentActivityId = null;
        // 当前页面
        let currentPage = 'home';

        // ==================== 初始�?====================
      

        // ==================== 页面切换 ====================
        function switchPage(page) {
            currentPage = page;
            const homePage = document.getElementById('homePage');
            const myPage = document.getElementById('myPage');
            const navHome = document.getElementById('navHome');
            const navMy = document.getElementById('navMy');

            // 更新导航样式
            if (page === 'home') {
                navHome.classList.remove('text-gray-400');
                navHome.classList.add('text-gray-900');
                navMy.classList.remove('text-gray-900');
                navMy.classList.add('text-gray-400');
            } else {
                navHome.classList.remove('text-gray-900');
                navHome.classList.add('text-gray-400');
                navMy.classList.remove('text-gray-400');
                navMy.classList.add('text-gray-900');
            }

            // 切换页面显示
            if (page === 'home') {
                homePage.classList.remove('page-hidden');
                myPage.classList.add('page-hidden');
            } else {
                homePage.classList.add('page-hidden');
                myPage.classList.remove('page-hidden');
                renderMyActivities();
            }
        }

        // ==================== 渲染我的活动 ====================
        function renderMyActivities() {
            const container = document.getElementById('myActivityList');
            const emptyState = document.getElementById('myEmptyState');

            // 获取已报名的活动
            const myActivities = normalizeActivities(activities).filter(a =>
                appliedActivities.includes(a.id) || publishedActivities.includes(a.id) || a.createdByMe
            );

            if (myActivities.length === 0) {
                container.innerHTML = '';
                emptyState.classList.remove('hidden');
                return;
            }

            emptyState.classList.add('hidden');

            container.innerHTML = myActivities.map((activity, index) => {
                const isPublished = publishedActivities.includes(activity.id) || activity.createdByMe;
                const badgeText = isPublished ? '我发布的' : '已报�?;
                const actionButton = isPublished
                    ? `<button onclick="event.stopPropagation(); showDetail(${activity.id})"
                                    class="bg-gray-900 text-white hover:bg-gray-800 px-4 py-2 rounded-xl text-sm font-medium transition-all">
                                查看详情
                            </button>`
                    : `<button onclick="event.stopPropagation(); cancelApply(${activity.id})"
                                    class="bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-xl text-sm font-medium transition-all">
                                取消报名
                            </button>`;

                return `
                    <div class="activity-card cursor-pointer rounded-3xl overflow-hidden bg-white shadow-sm hover:shadow-xl slide-up"
                         style="animation-delay: ${index * 0.05}s"
                         onclick="showDetail(${activity.id})">
                        <div class="relative h-52 overflow-hidden">
                            <img src="${activity.image}" alt="${activity.title}" class="card-img w-full h-full object-cover">
                            <div class="absolute inset-0 card-overlay"></div>
                            <div class="absolute top-3 right-3 bg-blue-600 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-medium text-white">
                                已报�?                            </div>
                            <div class="absolute bottom-0 left-0 right-0 p-4">
                                <h3 class="text-white font-semibold text-lg mb-2 line-clamp-1">${activity.title}</h3>
                                <div class="flex items-center gap-3 text-white/90 text-sm">
                                    <span class="flex items-center gap-1">
                                        <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                            <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l4.95-4.95a7 7 0 11-9.9-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"></path>
                                        </svg>
                                        ${activity.city}
                                    </span>
                                    <span class="flex items-center gap-1">
                                        <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                            <path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"></path>
                                        </svg>
                                        ${activity.dateDisplay || activity.date}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div class="p-4 flex items-center justify-between border-t border-gray-100">
                            <div class="flex items-center">
                                <div class="flex -space-x-2">
                                    ${activity.participants.slice(0, 3).map((p, i) =>
                                        `<div class="w-8 h-8 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 border-2 border-white flex items-center justify-center text-xs font-medium text-gray-600">${p[0]}</div>`
                                    ).join('')}
                                </div>
                                <span class="ml-2 text-sm text-gray-500">${activity.currentParticipants}/${activity.maxParticipants}</span>
                            </div>
                            <button onclick="event.stopPropagation(); cancelApply(${activity.id})"
                                    class="bg-red-50 text-red-600 hover:bg-red-100 px-4 py-2 rounded-xl text-sm font-medium transition-all">
                                取消报名
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // ==================== 取消报名 ====================
        function cancelApply(id) {
            if (publishedActivities.includes(id)) {
                showDetail(id);
                return;
            }

            const rawActivity = activities.find(a => a.id === id);
            if (!rawActivity) return;
            const activity = rawActivity;
            if (!Array.isArray(activity.participants)) {
                activity.participants = [];
            }
            if (typeof activity.currentParticipants !== 'number') {
                activity.currentParticipants = Number(activity.currentParticipants ?? activity.current_participants ?? 0);
            }

            // 从已报名列表中移�?            const index = appliedActivities.indexOf(id);
            if (index > -1) {
                appliedActivities.splice(index, 1);
            }

            // 更新活动参与者数�?            const meIndex = activity.participants.indexOf('\u6211');
            if (meIndex > -1) {
                activity.participants.splice(meIndex, 1);
                activity.currentParticipants--;
            }

            // 保存�?localStorage
            saveToLocalStorage();

            // 刷新页面
            renderMyActivities();
            filterActivities();
            renderFeaturedActivities();

            showToast('已取消报�?);

            // 如果在详情弹窗中，更新弹窗状�?            if (currentActivityId === id) {
                closeModal();
            }
        }

        // ==================== 渲染推荐活动 ====================
        function renderFeaturedActivities() {
            const container = document.getElementById('featuredList');
            const featured = activities.filter(a => a.featured).slice(0, 5);

            container.innerHTML = featured.map(activity => {
                activity = normalizeActivity(activity);
                const ratio = activity.currentParticipants / activity.maxParticipants;
                const isApplied = (appliedActivities || []).includes(activity.id);

                return `
                    <div class="flex-shrink-0 w-64 activity-card cursor-pointer rounded-3xl overflow-hidden bg-white shadow-sm hover:shadow-xl"
                         onclick="showDetail(${activity.id})">
                        <div class="relative h-40 overflow-hidden">
                            <img src="${activity.image}" alt="${activity.title}" class="card-img w-full h-full object-cover">
                            <div class="absolute inset-0 card-overlay"></div>
                            <div class="absolute bottom-3 left-3 right-3">
                                <h3 class="text-white font-semibold text-base mb-1 line-clamp-1">${activity.title}</h3>
                                <p class="text-white/80 text-xs">${activity.city} · ${activity.date}</p>
                            </div>
                            ${ratio >= 0.8 ? `
                                <div class="absolute top-3 left-3 px-2.5 py-1 bg-white/90 backdrop-blur-sm rounded-full text-xs font-medium ${isApplied ? 'text-blue-600' : 'text-orange-600'}">
                                    ${isApplied ? '已报�? : (ratio >= 1 ? '已满�? : '即将满员')}
                                </div>
                            ` : ''}
                        </div>
                    </div>
                `;
            }).join('');
        }

        // ==================== 渲染活动列表 ====================
        function renderActivities(data) {
            const container = document.getElementById('activityList');
            const emptyState = document.getElementById('emptyState');
            const countEl = document.getElementById('activityCount');

            if (!data || !Array.isArray(data) || data.length === 0) {
                container.innerHTML = '';
                emptyState.classList.remove('hidden');
                countEl.textContent = '0个活�?;
                return;
            }

            emptyState.classList.add('hidden');
            countEl.textContent = `${data.length}个活动`;

            container.innerHTML = data.map((activity, index) => {
                // 确保活动对象有默认�?                const safeActivity = normalizeActivity(activity);

                const isApplied = (appliedActivities || []).includes(safeActivity.id);
                const ratio = safeActivity.maxParticipants > 0 ? safeActivity.currentParticipants / safeActivity.maxParticipants : 0;

                const statusText = isApplied ? '已报�? : (ratio >= 1 ? '已满�? : '招募�?);
                const statusClass = isApplied ? 'bg-blue-600' : (ratio >= 1 ? 'bg-gray-500' : 'bg-white');
                const statusTextClass = isApplied ? 'text-blue-600' : 'text-gray-600';

                // 确保参与者数组有默认�?                const participants = safeActivity.participants || [];

                return `
                    <div class="activity-card cursor-pointer rounded-3xl overflow-hidden bg-white shadow-sm hover:shadow-xl slide-up"
                         style="animation-delay: ${index * 0.05}s"
                         onclick="showDetail(${safeActivity.id})">
                        <div class="relative h-52 overflow-hidden">
                            <img src="${safeActivity.image}" alt="${safeActivity.title}" class="card-img w-full h-full object-cover">
                            <div class="absolute inset-0 card-overlay"></div>
                            <div class="absolute top-3 right-3 ${statusClass} backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-medium ${isApplied ? 'text-white' : 'text-gray-900'}">
                                ${statusText}
                            </div>
                            <div class="absolute bottom-0 left-0 right-0 p-4">
                                <h3 class="text-white font-semibold text-lg mb-2 line-clamp-1">${safeActivity.title}</h3>
                                <div class="flex items-center gap-3 text-white/90 text-sm">
                                    <span class="flex items-center gap-1">
                                        <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                            <path fill-rule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l4.95-4.95a7 7 0 11-9.9-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clip-rule="evenodd"></path>
                                        </svg>
                                        ${safeActivity.city}
                                    </span>
                                    <span class="flex items-center gap-1">
                                        <svg class="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 20 20">
                                            <path fill-rule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clip-rule="evenodd"></path>
                                        </svg>
                                        ${safeActivity.date}
                                    </span>
                                </div>
                            </div>
                        </div>
                        <div class="p-4 flex items-center justify-between border-t border-gray-100">
                            <div class="flex items-center">
                                <div class="flex -space-x-2">
                                    ${participants.slice(0, 3).map((p, i) =>
                                        `<div class="w-8 h-8 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 border-2 border-white flex items-center justify-center text-xs font-medium text-gray-600">${p[0]}</div>`
                                    ).join('')}
                                </div>
                                <span class="ml-2 text-sm text-gray-500">${safeActivity.currentParticipants}/${safeActivity.maxParticipants}</span>
                            </div>
                            <button onclick="event.stopPropagation(); applyActivity(${safeActivity.id})"
                                    class="${isApplied ? 'bg-gray-200 text-gray-500 cursor-default' : 'bg-gray-900 text-white hover:bg-gray-800'} px-4 py-2 rounded-xl text-sm font-medium transition-all">
                                ${isApplied ? '已报�? : (ratio >= 1 ? '已满�? : '报名')}
                            </button>
                        </div>
                    </div>
                `;
            }).join('');
        }

        // ==================== 分类筛�?====================
        function setCategory(category) {
            currentCategory = category;

            // 更新按钮样式
            const buttons = document.querySelectorAll('.category-btn');
            buttons.forEach(btn => {
                btn.classList.remove('bg-gray-900', 'text-white');
                btn.classList.add('bg-gray-100', 'text-gray-600');
            });

            const activeBtn = category ? document.getElementById(`cat-${category.toLowerCase()}`) : document.getElementById('cat-all');
            activeBtn.classList.remove('bg-gray-100', 'text-gray-600');
            activeBtn.classList.add('bg-gray-900', 'text-white');

            filterActivities();
        }

        // ==================== 筛选函�?====================
        function filterActivities() {
            const searchQuery = document.getElementById('searchInput').value.toLowerCase();

            let filtered = activities;

            if (currentCategory) {
                filtered = filtered.filter(a => a.category === currentCategory);
            }

            if (searchQuery) {
                filtered = filtered.filter(a =>
                    a.title.toLowerCase().includes(searchQuery) ||
                    a.type.toLowerCase().includes(searchQuery) ||
                    a.location.toLowerCase().includes(searchQuery) ||
                    a.city.toLowerCase().includes(searchQuery)
                );
            }

            renderActivities(filtered);
        }

        // ==================== 重置筛�?====================
        function resetFilters() {
            document.getElementById('searchInput').value = '';
            setCategory('');
        }

        // ==================== 详情弹窗 ====================
        function showDetail(id) {
            const activity = activities.find(a => a.id === id);
            if (!activity) return;

            currentActivityId = id;
            const isApplied = appliedActivities.includes(id);
            const ratio = activity.currentParticipants / activity.maxParticipants;

            // 状�?            let statusText, statusClass;
            if (isApplied) {
                statusText = '已报�?;
                statusClass = 'bg-blue-600';
            } else if (ratio >= 1) {
                statusText = '已满�?;
                statusClass = 'bg-gray-500';
            } else if (ratio >= 0.8) {
                statusText = '即将满员';
                statusClass = 'bg-orange-500';
            } else {
                statusText = '招募�?;
                statusClass = 'bg-green-500';
            }

            // 更新弹窗内容
            document.getElementById('modalImage').src = activity.image;
            document.getElementById('modalStatus').textContent = statusText;
            document.getElementById('modalStatus').className = `absolute bottom-4 left-4 px-3 py-1.5 rounded-full text-xs font-medium text-white ${statusClass}`;
            document.getElementById('modalTitle').textContent = activity.title;
            document.getElementById('modalLocation').querySelector('span').textContent = `${activity.city} · ${activity.location}`;
            document.getElementById('modalDate').textContent = activity.dateDisplay || activity.date;
            document.getElementById('modalTime').textContent = activity.time;
            document.getElementById('modalParticipants').textContent = `${activity.currentParticipants}/${activity.maxParticipants}`;
            document.getElementById('modalDescription').textContent = activity.description;
            document.getElementById('modalFee').textContent = activity.fee;
            document.getElementById('modalParticipantCount').textContent = `(${activity.currentParticipants}�?`;

            // 参与者列�?            const avatarsHtml = activity.participants.map((p, i) =>
                `<div class="w-10 h-10 rounded-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center text-sm font-medium text-gray-600">${p[0]}</div>`
            ).join('');
            document.getElementById('modalParticipantsList').innerHTML = avatarsHtml;

            // 按钮
            const btn = document.getElementById('modalApplyBtn');
            if (isApplied) {
                btn.textContent = '已报�?;
                btn.className = 'w-full py-4 rounded-2xl font-medium bg-gray-200 text-gray-500 cursor-default';
            } else if (ratio >= 1) {
                btn.textContent = '已满�?;
                btn.className = 'w-full py-4 rounded-2xl font-medium bg-gray-200 text-gray-500 cursor-not-allowed';
            } else {
                btn.textContent = '立即报名';
                btn.className = 'w-full py-4 rounded-2xl font-semibold bg-gray-900 text-white hover:bg-gray-800 transition-all duration-200';
            }

            document.getElementById('modal').classList.remove('hidden');
            document.body.style.overflow = 'hidden';
        }

        function closeModal() {
            document.getElementById('modal').classList.add('hidden');
            document.body.style.overflow = '';
            currentActivityId = null;
        }

        // ESC 关闭
        document.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') {
                closeModal();
            }
        });

        // ==================== 报名功能 ====================
        function applyActivity(id) {
            const activity = activities.find(a => a.id === id);
            if (!activity) return;

            if (activity.currentParticipants >= activity.maxParticipants) {
                showToast('该活动已满员');
                return;
            }

            if (appliedActivities.includes(id)) {
                showToast('您已经报名过这个活动�?);
                return;
            }

            appliedActivities.push(id);
            activity.currentParticipants++;
            activity.participants.push('\u6211');

            // 保存�?localStorage
            saveToLocalStorage();

            filterActivities();
            renderFeaturedActivities();
            renderMyActivities();

            showToast('报名成功！期待与您一起参加活�?);

            // 如果在弹窗中，更新弹窗状�?            if (currentActivityId === id) {
                showDetail(id);
            }
        }

        function applyFromModal() {
            if (currentActivityId) {
                applyActivity(currentActivityId);
            }
        }

        // ==================== Toast 提示 ====================
        function showToast(message) {
            const toast = document.getElementById('toast');
            toast.textContent = message;
            toast.classList.remove('hidden');

            setTimeout(() => {
                toast.classList.add('hidden');
            }, 3000);
        }

        // ==================== 发布活动 ====================
        let selectedImageIndex = 0;
        const publishImages = [
            'https://images.unsplash.com/photo-1554068865-24cecd4e34b8?w=600&h=400&fit=crop',
            'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=600&h=400&fit=crop',
            'https://images.unsplash.com/photo-1551632811-561732d1e306?w=600&h=400&fit=crop'
        ];

        function openPublishModal() {
            document.getElementById('publishModal').classList.remove('hidden');
            document.body.style.overflow = 'hidden';
            selectImage(0);
        }

        function closePublishModal() {
            document.getElementById('publishModal').classList.add('hidden');
            document.body.style.overflow = '';
            resetPublishForm();
        }

        function resetPublishForm() {
            document.getElementById('publishTitle').value = '';
            document.getElementById('publishCategory').value = 'SPORTS';
            document.getElementById('publishCity').value = '北京';
            document.getElementById('publishLocation').value = '';
            document.getElementById('publishDate').value = '';
            document.getElementById('publishTime').value = '';
            document.getElementById('publishDescription').value = '';
            document.getElementById('publishFee').value = '';
            document.getElementById('participantsValue').textContent = '4';
        }

        function adjustParticipants(delta) {
            const el = document.getElementById('participantsValue');
            let value = parseInt(el.textContent);
            value = Math.max(2, Math.min(20, value + delta));
            el.textContent = value;
        }

        function selectImage(index) {
            selectedImageIndex = index;
            const options = document.querySelectorAll('.publish-option');
            options.forEach((opt, i) => {
                const indicator = opt.querySelector('.selected-indicator');
                if (i === index) {
                    opt.classList.remove('border-transparent');
                    opt.classList.add('border-gray-900');
                    indicator.classList.remove('hidden');
                } else {
                    opt.classList.add('border-transparent');
                    opt.classList.remove('border-gray-900');
                    indicator.classList.add('hidden');
                }
            });
        }

        // ==================== 重置数据 ====================
        function resetData() {
            if (confirm('确定要重置所有数据吗？这将清除所有已发布的活动和报名记录�?)) {
                // 清除 localStorage
                localStorage.removeItem(STORAGE_KEYS.ACTIVITIES);
                localStorage.removeItem(STORAGE_KEYS.APPLIED);
                localStorage.removeItem(STORAGE_KEYS.PUBLISHED);

                // 重置为默认数�?                activities = normalizeActivities(defaultActivities);
                appliedActivities = [];
                publishedActivities = [];

                // 刷新页面
                renderFeaturedActivities();
                renderActivities(activities);
                renderMyActivities();

                showToast('数据已重�?);
            }
        }

        async function submitActivity() {
    const title = document.getElementById('publishTitle').value.trim();
    const category = document.getElementById('publishCategory').value;
    const city = document.getElementById('publishCity').value;
    const location = document.getElementById('publishLocation').value.trim();
    const dateInput = document.getElementById('publishDate').value;
    const time = document.getElementById('publishTime').value.trim();
    const maxParticipants = parseInt(document.getElementById('participantsValue').textContent);
    const description = document.getElementById('publishDescription').value.trim();
    const fee = document.getElementById('publishFee').value.trim();

    if (!title) {
        showToast('请输入活动标�?);
        return;
    }
    if (!location) {
        showToast('请输入活动地�?);
        return;
    }
    if (!dateInput) {
        showToast('请选择活动日期');
        return;
    }
    if (!time) {
        showToast('请输入活动时�?);
        return;
    }
    if (!description) {
        showToast('请输入活动描�?);
        return;
    }
    if (!fee) {
        showToast('请输入费用说�?);
        return;
    }

    // 确保日期格式�?YYYY-MM-DD
    const dateObj = new Date(dateInput);
    const dateStr = dateInput; // 使用标准日期格式 YYYY-MM-DD

    const categoryTypes = {
        SPORTS: ['羽毛�?, '跑步', '网球', '游泳', '健身'],
        LEISURE: ['咖啡', '看电�?, '桌游', '聚餐', 'KTV'],
        OUTDOOR: ['爬山', '徒步', '骑行', '露营', '旅行']
    };
    const type = categoryTypes[category][Math.floor(Math.random() * categoryTypes[category].length)];

    try {
        const newActivity = {
            title,
            type,
            category,
            city,
            location,
            date: dateStr,  // 使用标准日期格式
            date_display: dateStr,  // 使用标准日期格式
            time,
            max_participants: maxParticipants,
            current_participants: 1,
            description,
            fee,
            image: publishImages[selectedImageIndex],
            featured: true
        };

        const { data, error } = await supabaseClient
            .from('activities')
            .insert([newActivity])
            .select();

        if (error) {
            console.error('发布活动失败 - 完整错误信息:');
            console.error('error:', error);
            console.error('error.message:', error.message);
            console.error('error.details:', error.details);
            console.error('error.hint:', error.hint);
            console.error('error.code:', error.code);
            throw new Error(error.message || '插入数据库失�?);
        }

        if (Array.isArray(data) && data.length > 0) {
            const insertedActivity = normalizeActivity(data[0]);
            publishedActivities.push(insertedActivity.id);
            appliedActivities.push(insertedActivity.id);
        }

        const updatedActivities = await fetchActivitiesFromDatabase();
        if (updatedActivities.length > 0) {
            activities = normalizeActivities(updatedActivities);
        } else if (Array.isArray(data) && data.length > 0) {
            activities = [normalizeActivity(data[0]), ...normalizeActivities(activities)];
        }

        saveToLocalStorage();
        renderFeaturedActivities();
        renderActivities(activities);
        renderMyActivities();
        closePublishModal();

        showToast('活动发布成功�?);
    } catch (error) {
        console.error('发布活动失败:', error);
        showToast('活动发布失败，请重试');
    }
}
    
