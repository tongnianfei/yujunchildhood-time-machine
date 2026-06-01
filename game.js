// 游戏数据
const gameData = {
    playerName: '宇钧', // 默认玩家名
    birthYear: '85后',
    nativePlace: '广东·深圳',
    answers: {
        station1: null,
        station2: null,
        station2Detail: null,
        station3: 0,
        station4place: null,
        station4taste: null,
        station5: null
    },
    year: null,
    soundAnswers: ['大风车', '小霸王', '深圳电视台', '公交车/小巴', '台风天']
};

// DOM元素
const introScreen = document.getElementById('intro-screen');
const gameScreen = document.getElementById('game-screen');
const resultScreen = document.getElementById('result-screen');
const typingIntro = document.getElementById('typing-intro');
const startBtn = document.getElementById('start-btn');
const stationHeader = document.getElementById('station-header');
const stationTitle = document.getElementById('station-title');
const dialogContent = document.getElementById('dialog-content');
const optionsContainer = document.getElementById('options-container');
const inputContainer = document.getElementById('input-container');
const userInput = document.getElementById('user-input');
const submitBtn = document.getElementById('submit-btn');
const progressFill = document.getElementById('progress-fill');
const currentStation = document.getElementById('current-station');
const fileContent = document.getElementById('file-content');
const resultMessage = document.getElementById('result-message');
const restartBtn = document.getElementById('restart-btn');
const imageModal = document.getElementById('image-modal');
const modalImage = document.getElementById('modal-image');
const closeModal = document.getElementById('close-modal');
// 声音元素（使用Web Audio API生成简单音效）
const sounds = {};

// 创建简单音效
function createSound(frequency, duration, type = 'sine') {
    return {
        play: function() {
            try {
                const audioContext = new (window.AudioContext || window.webkitAudioContext)();
                const oscillator = audioContext.createOscillator();
                const gainNode = audioContext.createGain();
                
                oscillator.connect(gainNode);
                gainNode.connect(audioContext.destination);
                
                oscillator.type = type;
                oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
                
                gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
                gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + duration);
                
                oscillator.start(audioContext.currentTime);
                oscillator.stop(audioContext.currentTime + duration);
            } catch (e) {
                console.log('音效生成失败:', e.message);
            }
        }
    };
}

// 初始化音效
sounds[1] = createSound(440, 0.3); // 大风车 - 简单音调
sounds[2] = createSound(880, 0.1); // 小霸王 - 电子音
sounds[3] = createSound(330, 0.2); // 新闻播报
sounds[4] = createSound(550, 0.2); // 公交报站
sounds[5] = createSound(220, 0.4); // 台风声

// 图片数据 - 使用网络图片
const images = {
    '世界之窗': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=90s%20Shenzhen%20Window%20of%20the%20World%20theme%20park%20vintage%20photo&image_size=landscape_16_9',
    '锦绣中华': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=90s%20Shenzhen%20Splendid%20China%20miniature%20scenic%20spot%20vintage%20photo&image_size=landscape_16_9',
    '荔枝公园': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=90s%20Shenzhen%20Litchi%20Park%20with%20litchi%20trees%20vintage%20photo&image_size=landscape_16_9',
    '华强北': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=90s%20Shenzhen%20Huaqiangbei%20electronics%20market%20busy%20street%20vintage%20photo&image_size=landscape_16_9',
    '大梅沙': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=90s%20Shenzhen%20Dameisha%20beach%20summer%20vacation%20vintage%20photo&image_size=landscape_16_9',
    '台风天': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=90s%20Shenzhen%20typhoon%20day%20windy%20rainy%20weather%20vintage%20photo&image_size=landscape_16_9',
    '小卖部': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=90s%20Chinese%20school%20snack%20store%20candy%20toys%20vintage%20photo&image_size=landscape_16_9',
    '游戏厅': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=90s%20Chinese%20arcade%20game%20center%20retro%20gaming%20vintage%20photo&image_size=landscape_16_9',
    '电视': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=90s%20old%20CRT%20television%20cartoon%20playing%20vintage%20photo&image_size=landscape_16_9',
    '巷子': 'https://trae-api-cn.mchost.guru/api/ide/v1/text_to_image?prompt=90s%20Chinese%20alley%20kids%20playing%20retro%20games%20vintage%20photo&image_size=landscape_16_9'
};

// 当前游戏状态
let currentStep = 'intro';
let station = 0;
let subStep = 0;

// 打字效果
function typeWriter(text, element, callback) {
    let i = 0;
    element.innerHTML = '';
    const speed = 50;

    function type() {
        if (i < text.length) {
            element.innerHTML += text.charAt(i);
            i++;
            setTimeout(type, speed);
        } else {
            element.innerHTML += '<span class="cursor">_</span>';
            if (callback) setTimeout(callback, 500);
        }
    }
    type();
}

// 播放声音
window.playSound = function(soundNumber) {
    const sound = sounds[soundNumber];
    if (sound) {
        try {
            sound.currentTime = 0;
            sound.play().catch((error) => {
                console.log('音频播放失败:', error.message);
            });
        } catch (e) {
            console.log('音频播放异常:', e.message);
        }
    }
}

// 显示图片
function showImage(imageKey) {
    const imagePath = images[imageKey];
    if (imagePath) {
        modalImage.src = imagePath;
        imageModal.classList.remove('hidden');
    }
}

// 显示选项
function showOptions(options) {
    optionsContainer.innerHTML = '';
    options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerHTML = option.text;
        btn.dataset.value = option.value;
        btn.addEventListener('click', () => handleOptionClick(option));
        optionsContainer.appendChild(btn);
    });
    optionsContainer.style.display = 'flex';
    inputContainer.style.display = 'none';
}

// 显示输入框
function showInput(placeholder = '输入你的答案...') {
    optionsContainer.style.display = 'none';
    inputContainer.style.display = 'flex';
    userInput.placeholder = placeholder;
    userInput.value = '';
    userInput.focus();
}

// 隐藏选项和输入
function hideOptionsAndInput() {
    optionsContainer.style.display = 'none';
    inputContainer.style.display = 'none';
}

// 处理选项点击
function handleOptionClick(option) {
    // 根据不同站点处理选项
    switch (station) {
        case 1:
            gameData.answers.station1 = option.value;
            showYearResponse(option.value);
            break;
        case 2:
            if (subStep === 0) {
                gameData.answers.station2 = option.value;
                showStation2Detail(option.value);
            } else {
                gameData.answers.station2Detail = option.value;
                showStation2Response(option.value);
            }
            break;
        case 3:
            // 声音密码站的选项处理
            if (subStep > 0 && subStep <= 5) {
                checkSoundAnswer(option.value, subStep - 1);
            }
            break;
        case 4:
            if (subStep === 0) {
                gameData.answers.station4place = option.value;
                showStation4Question2();
            } else {
                gameData.answers.station4taste = option.value;
                showStation4Response(option.value);
            }
            break;
        case 5:
            gameData.answers.station5 = option.value;
            showStation5Response(option.value);
            break;
    }
}

// 处理输入提交
function handleInputSubmit() {
    const answer = userInput.value.trim();
    if (!answer) return;
    
    switch (station) {
        case 1:
            const age = parseInt(answer);
            if (!isNaN(age)) {
                gameData.answers.station1 = age;
                showYearResponse(age);
            } else {
                dialogContent.innerHTML = '请输入一个数字哦~';
            }
            break;
        case 3:
            // 声音密码站的输入处理
            if (subStep > 0 && subStep <= 5) {
                checkSoundAnswer(answer, subStep - 1);
            }
            break;
        case 5:
            if (answer) {
                gameData.answers.station5 = '其他：' + answer;
                showStation5Response('其他');
            }
            break;
    }
    userInput.value = '';
}

// 根据年龄显示年份回应
function showYearResponse(age) {
    let yearRange = '';
    let response = '';
    
    if (age >= 6 && age <= 7) {
        yearRange = '1992-1993';
        response = '📟 时光机锁定1992-1993年！那年的深圳，世界之窗刚开园，地王大厦还在打地基。街边还有大片工地，空气中全是水泥和新生事物的味道……';
    } else if (age >= 8 && age <= 9) {
        yearRange = '1994-1995';
        response = '📟 时光机锁定1994-1995年！那年深圳满城都在聊\'97回归，华强北的电子市场已经人山人海，你肯定跟着爸妈逛过……';
    } else if (age >= 10 && age <= 11) {
        yearRange = '1996-1997';
        response = '📟 时光机锁定1996-1997年！那年香港回归，全深圳都在倒计时。你的书包里是不是也塞满了小浣熊水浒卡？';
    } else if (age >= 12 && age <= 13) {
        yearRange = '1998-1999';
        response = '📟 时光机锁定1998-1999年！那年世界杯罗纳尔多留着光头，欢乐谷刚刚开园。你大概已经开始偷偷攒零花钱去游戏厅了……';
    } else {
        yearRange = '199X';
        response = '📟 时光机锁定199X年！那年的深圳，一定有很多美好的回忆……';
    }
    
    gameData.year = yearRange;
    
    hideOptionsAndInput();
    dialogContent.innerHTML = response + '<br><br>✅ 时光机降落成功！欢迎回到' + yearRange + '年的深圳——';
    
    setTimeout(() => {
        station = 2;
        subStep = 0;
        updateProgress();
        station2();
    }, 3000);
}

// 第2站详情
function showStation2Detail(choice) {
    subStep = 1;
    
    if (choice === 'A') {
        dialogContent.innerHTML = '🍬 小卖部玻璃柜里琳琅满目——<br><br>你攥着五毛钱，最想买哪个？';
        showOptions([
            { text: '1️⃣ 大白兔奶糖（5毛3颗）', value: '大白兔奶糖' },
            { text: '2️⃣ 麦丽素（巧克力味的"仙丹"，假装中毒必备）', value: '麦丽素' },
            { text: '3️⃣ 小浣熊干脆面（其实是为了里面的水浒卡）', value: '小浣熊干脆面' },
            { text: '4️⃣ 辣条/牛板筋（五毛钱的快乐）', value: '辣条/牛板筋' },
            { text: '5️⃣ 娃哈哈AD钙奶', value: '娃哈哈AD钙奶' }
        ]);
    } else if (choice === 'B') {
        dialogContent.innerHTML = '🕹️ 游戏厅里烟雾缭绕，投币声此起彼伏——<br><br>你最想投币玩哪台？';
        showOptions([
            { text: '1️⃣ 拳皇97（八神庵的葵花三连！）', value: '拳皇97' },
            { text: '2️⃣ 合金弹头（一条命能撑到第几关？）', value: '合金弹头' },
            { text: '3️⃣ 恐龙快打（黄帽子的旋转拳！）', value: '恐龙快打' },
            { text: '4️⃣ 三国战纪（选赵云还是关羽？）', value: '三国战纪' }
        ]);
    } else if (choice === 'C') {
        dialogContent.innerHTML = '📺 你甩掉书包，打开那台笨重的大彩电——<br><br>放学到6点，你锁定的频道是？';
        showOptions([
            { text: '1️⃣ 大风车（中央一台，红果果绿泡泡）', value: '大风车' },
            { text: '2️⃣ 变形金刚（"汽车人，变形出发！"）', value: '变形金刚' },
            { text: '3️⃣ 七龙珠（龟派气功——！）', value: '七龙珠' },
            { text: '4️⃣ 灌篮高手（流川枫好帅！）', value: '灌篮高手' },
            { text: '5️⃣ 葫芦兄弟（"妖精，放了我爷爷！"）', value: '葫芦兄弟' }
        ]);
    } else if (choice === 'D') {
        dialogContent.innerHTML = '⚡ 巷子里传来嘈杂声，伙伴们已经开玩了——<br><br>你加入哪一局？';
        showOptions([
            { text: '1️⃣ 弹珠（地上挖三个洞，玻璃珠对决）', value: '弹珠' },
            { text: '2️⃣ 陀螺（看谁转到最后！）', value: '陀螺' },
            { text: '3️⃣ 拍画片/烟纸（赢到手肿也不停）', value: '拍画片/烟纸' },
            { text: '4️⃣ 悠悠球（"睡眠""遛狗""环游世界"）', value: '悠悠球' },
            { text: '5️⃣ 四驱车（迷你四驱，冲冲冲！）', value: '四驱车' }
        ]);
    }
}

// 第2站回应
function showStation2Response(detailChoice) {
    let response = '📟 零食坐标锁定！<br><br>';
    
    if (gameData.answers.station2 === 'A') {
        if (detailChoice === '小浣熊干脆面') {
            response = '📟 零食坐标锁定！<br><br>恭喜抽到「豹子头林冲」卡！🔥 当年全班只有两个同学抽到过，你是不是也攒过一整套？最后差哪张？';
        } else {
            response = '📟 零食坐标锁定！<br><br>「' + detailChoice + '」——五毛钱的快乐，至今还记得那个味道！';
        }
    } else if (gameData.answers.station2 === 'B') {
        response = '📟 街机坐标锁定！<br><br>来，现场考你——拳皇97里八神庵的必杀技怎么搓？⬇️↘️⬇️↘️+拳！搓对了吗？😂<br><br>说实话，当年你一个币最长撑过几关？';
    } else if (gameData.answers.station2 === 'C') {
        response = '📟 频道锁定！<br><br>再来一轮——经典台词竞猜，哪句是你当年最爱模仿的？<br><br>🅰️ "代表月亮消灭你！"<br>🅱️ "真相只有一个！"<br>🅲️ "既然你诚心诚意地发问了！"<br>🅳️ "我是要成为海贼王的男人！"';
        
        // 显示台词选项
        setTimeout(() => {
            showOptions([
                { text: '🅰️ "代表月亮消灭你！"', value: 'A' },
                { text: '🅱️ "真相只有一个！"', value: 'B' },
                { text: '🅲️ "既然你诚心诚意地发问了！"', value: 'C' },
                { text: '🅳️ "我是要成为海贼王的男人！"', value: 'D' }
            ]);
        }, 100);
        
        return; // 等待用户选择台词
    } else if (gameData.answers.station2 === 'D') {
        if (detailChoice === '四驱车') {
            response = '📟 游戏坐标锁定！<br><br>你的战车叫什么？是不是也幻想过装上"龙头"和"凤尾"？🏎️';
        } else if (detailChoice === '弹珠') {
            response = '📟 游戏坐标锁定！<br><br>你那颗最厉害的玻璃珠是什么花纹的？还在吗？';
        } else {
            response = '📟 游戏坐标锁定！<br><br>「' + detailChoice + '」——当年玩这个是不是能玩一整天？';
        }
    }
    
    hideOptionsAndInput();
    dialogContent.innerHTML = response;
    
    setTimeout(() => {
        station = 3;
        subStep = 0;
        updateProgress();
        station3();
    }, 3000);
}

// 处理台词选择
function handleLineChoice(choice) {
    hideOptionsAndInput();
    dialogContent.innerHTML = '📟 🤣 当年对着镜子比划过吧？别装！';
    
    setTimeout(() => {
        station = 3;
        subStep = 0;
        updateProgress();
        station3();
    }, 2000);
}

// 检查声音答案
function checkSoundAnswer(answer, index) {
    subStep++;
    const correctAnswer = gameData.soundAnswers[index];
    const isCorrect = answer.includes(correctAnswer) || 
                      (index === 0 && answer.includes('风车')) ||
                      (index === 1 && (answer.includes('霸王') || answer.includes('游戏'))) ||
                      (index === 2 && answer.includes('新闻')) ||
                      (index === 3 && (answer.includes('公交') || answer.includes('小巴') || answer.includes('车'))) ||
                      (index === 4 && (answer.includes('台风') || answer.includes('暴雨')));
    
    if (isCorrect) {
        gameData.answers.station3++;
        dialogContent.innerHTML = '✅ 正确！';
    } else {
        dialogContent.innerHTML = '❌ 答案是：' + correctAnswer;
    }
    
    hideOptionsAndInput();
    
    setTimeout(() => {
        if (subStep <= 5) {
            station3();
        } else {
            // 声音密码站结束
            const correctCount = gameData.answers.station3;
            let response = '📟 台风天！🌀 窗户上贴的米字胶布、阳台上的花盆全搬进来、妈妈疯狂收衣服——深圳人的台风天DNA动了！<br><br>';
            response += '声音密码验证完毕！答对 ' + correctCount + '/5 ✅<br><br>';
            if (correctCount >= 3) {
                response += '猜对3个以上，你绝对是原装90年代深圳小朋友！';
            } else {
                response += '继续加油，多听听90年代的声音吧！';
            }
            dialogContent.innerHTML = response;
            
            setTimeout(() => {
                station = 4;
                subStep = 0;
                updateProgress();
                station4();
            }, 3000);
        }
    }, 1500);
}

// 更新进度条
function updateProgress() {
    currentStation.textContent = station;
    progressFill.style.width = ((station / 5) * 100) + '%';
}

// 第1站
function station1() {
    stationTitle.textContent = '第1站：时光坐标';
    dialogContent.innerHTML = gameData.playerName + '小朋友，六一儿童节限时穿越回童年系统开启——<br><br>你最想回到几岁啊？';
    showInput('输入你想回到的年龄...');
}

// 第2站
function station2() {
    stationTitle.textContent = '第2站：放学争夺战';
    dialogContent.innerHTML = '叮铃铃——放学了！现在是你每天最快乐的时刻，你冲出校门选哪条路？';
    showOptions([
        { text: 'A. 冲向学校门口小卖部 🍬', value: 'A' },
        { text: 'B. 直奔街角游戏厅 🕹️', value: 'B' },
        { text: 'C. 飞奔回家守电视 📺', value: 'C' },
        { text: 'D. 在巷子里跟伙伴疯跑 ⚡', value: 'D' }
    ]);
}

// 第3站
function station3() {
    stationTitle.textContent = '第3站：声音密码';
    
    if (subStep === 0) {
        dialogContent.innerHTML = '时光机捕获到5段来自90年代深圳的声音信号，请辨认——';
        subStep = 1;
        
        setTimeout(() => {
            dialogContent.innerHTML = '🔊 第1声：🎵 "大风车吱呀吱悠悠地转~"<br><br>这是什么？<br><br><button class="sound-btn" onclick="playSound(1)">🔊 播放声音</button>';
            showInput('输入你的答案...');
            playSound(1);
        }, 1500);
    } else if (subStep === 2) {
        dialogContent.innerHTML = '✅ 正确！下一个——<br><br>🔊 第2声：🎮 "登登登登~登登~" （8-bit电子音）<br><br>听出来了吗？<br><br><button class="sound-btn" onclick="playSound(2)">🔊 播放声音</button>';
        showInput('输入你的答案...');
        playSound(2);
    } else if (subStep === 3) {
        dialogContent.innerHTML = '✅ 小霸王游戏机开机声！当年听到这个声音就知道——好日子来了！下一个——<br><br>🔊 第3声：📺 "下面播送一条深圳新闻……"<br><br>这是哪里的？<br><br><button class="sound-btn" onclick="playSound(3)">🔊 播放声音</button>';
        showInput('输入你的答案...');
        playSound(3);
    } else if (subStep === 4) {
        dialogContent.innerHTML = '✅ 深圳电视台！每天晚饭的BGM！下一个——<br><br>🔊 第4声：🚌 "前方到站——世界之窗"<br><br>什么来了？<br><br><button class="sound-btn" onclick="playSound(4)">🔊 播放声音</button>';
        showInput('输入你的答案...');
        playSound(4);
    } else if (subStep === 5) {
        dialogContent.innerHTML = '✅ 深圳公交车/小巴报站！当年满大街都是招手停的小巴！最后一个——<br><br>🔊 第5声：🌧️ 窗外狂风呼呼+一声大喊"收衫啊！"<br><br>这是深圳什么天？<br><br><button class="sound-btn" onclick="playSound(5)">🔊 播放声音</button>';
        showInput('输入你的答案...');
        playSound(5);
    }
}

// 第4站
function station4() {
    stationTitle.textContent = '第4站：深圳记忆盲盒';
    
    if (subStep === 0) {
        dialogContent.innerHTML = '时光机扫描到你的地理记忆库——<br><br>问题1：小时候最想去/去得最多的深圳地方是？';
        showOptions([
            { text: '🅰️ 世界之窗（埃菲尔铁塔虽然是缩小的，但站在下面还是觉得好高！）', value: '世界之窗' },
            { text: '🅱️ 锦绣中华（一天"游遍"全中国）', value: '锦绣中华' },
            { text: '🅲️ 荔枝公园（摘荔枝、划小船）', value: '荔枝公园' },
            { text: '🅳️ 华强北（跟着爸妈逛电子市场，眼花缭乱）', value: '华强北' },
            { text: '🅴️ 大梅沙（夏天必去，人山人海也要下海）', value: '大梅沙' }
        ]);
    }
}

// 第4站问题2
function showStation4Question2() {
    subStep = 1;
    
    // 显示对应的地标图片
    if (images[gameData.answers.station4place]) {
        setTimeout(() => {
            showImage(gameData.answers.station4place);
        }, 500);
    }
    
    dialogContent.innerHTML = '✅ 地标已锁定！<br><br>问题2：深圳的夏天，你记忆最深的味道是？';
    showOptions([
        { text: '🅰️ 荔枝的甜（南山荔枝！）', value: '荔枝' },
        { text: '🅱️ 冰镇维他奶', value: '冰镇维他奶' },
        { text: '🅲️ 凉茶（苦！但妈说喝了不上火）', value: '凉茶' },
        { text: '🅳️ 绿豆沙/老火汤', value: '绿豆沙/老火汤' }
    ]);
}

// 第4站回应
function showStation4Response(taste) {
    let response = '📟 深圳味觉坐标校准完毕！<br><br>';
    
    if (taste === '凉茶') {
        response += '选凉茶的同学——你是不是被妈拽去过黄振龙？那个苦味，二十年忘不了😂';
    } else if (taste === '荔枝') {
        response += '选荔枝的——南山的桂味和糯米糍，是不是至今每年夏天还要吃？';
    } else {
        response += '「' + taste + '」——这就是深圳夏天的味道！';
    }
    
    hideOptionsAndInput();
    dialogContent.innerHTML = response;
    
    setTimeout(() => {
        station = 5;
        subStep = 0;
        updateProgress();
        station5();
    }, 3000);
}

// 第5站
function station5() {
    stationTitle.textContent = '第5站：英雄帖（最后一站！）';
    dialogContent.innerHTML = '时光机即将返程，最后一个坐标需要校准——<br><br>当年你心目中的英雄是谁？';
    showOptions([
        { text: '1️⃣ 爸爸（什么都会修的超人）', value: '爸爸' },
        { text: '2️⃣ 孙悟空（七十二变太酷了）', value: '孙悟空' },
        { text: '3️⃣ 流川枫/樱木花道（篮球场上的神）', value: '流川枫/樱木花道' },
        { text: '4️⃣ 变形金刚里的擎天柱', value: '擎天柱' },
        { text: '5️⃣ 其他_______（请填写）', value: '其他' }
    ]);
}

// 第5站回应
function showStation5Response(hero) {
    let response = '📟 英雄已确认！你身上至今还藏着TA的影子——<br><br>';
    
    switch (hero) {
        case '爸爸':
            response += '比如你遇到问题总想自己动手搞定的那股劲儿。你爸给了你最深的底气。';
            break;
        case '孙悟空':
            response += '比如你骨子里那股不服输、敢硬刚的脾气。你到现在还是那个不服就干的少年。';
            break;
        case '流川枫/樱木花道':
            response += '比如你认真起来眼里只有目标的那一面。球场上也好，生活里也好，你一直是个狠人。';
            break;
        case '擎天柱':
            response += '比如你保护身边人的责任感。你表面硬核，心里一直装着要守护的人。';
            break;
        case '其他':
            response += '那个人一定在你心里留下了很深的印记，到现在还在影响你做事的方式。';
            break;
    }
    
    hideOptionsAndInput();
    dialogContent.innerHTML = response;
    
    setTimeout(() => {
        showResult();
    }, 3000);
}

// 显示结果档案
function showResult() {
    gameScreen.style.display = 'none';
    resultScreen.style.display = 'block';
    resultScreen.style.opacity = '1';
    
    // 获取童年神物
    let childhoodItem = '';
    if (gameData.answers.station2 === 'A') {
        childhoodItem = gameData.answers.station2Detail || '零食';
    } else if (gameData.answers.station2 === 'B') {
        childhoodItem = gameData.answers.station2Detail || '街机';
    } else if (gameData.answers.station2 === 'C') {
        childhoodItem = gameData.answers.station2Detail || '动画片';
    } else if (gameData.answers.station2 === 'D') {
        childhoodItem = gameData.answers.station2Detail || '玩具';
    }
    
    // 获取放学路线描述
    let schoolRoute = '';
    switch (gameData.answers.station2) {
        case 'A': schoolRoute = '冲向小卖部'; break;
        case 'B': schoolRoute = '直奔游戏厅'; break;
        case 'C': schoolRoute = '飞奔回家守电视'; break;
        case 'D': schoolRoute = '巷子里疯跑'; break;
    }
    
    // 计算评级
    let rating = '⭐⭐⭐⭐⭐';
    const score = gameData.answers.station3;
    if (score < 2) rating = '⭐⭐⭐';
    else if (score < 4) rating = '⭐⭐⭐⭐';
    
    const fileText = `姓名：${gameData.playerName}小朋友\n\n穿越目标：${gameData.answers.station1}岁\n\n降落地点：${gameData.year}年 · 深圳\n\n放学路线：${schoolRoute}\n\n童年神物：${childhoodItem}\n\n声音密码：答对${gameData.answers.station3}/5\n\n深圳地标：${gameData.answers.station4place}\n\n夏天味道：${gameData.answers.station4taste}\n\n童年英雄：${gameData.answers.station5}\n\n档案评级：${rating}\n\n纯正深圳90年代原住民`;
    
    fileContent.textContent = fileText;
    
    resultMessage.innerHTML = `时光机只能回到记忆里。<br><br>但那些年追过的动画片、攒过的干脆面卡、在华强北迷过的路、台风天窗户上贴的米字胶布……它们没有消失，它们变成了你现在的样子。<br><br>深圳的楼越盖越高，地铁线路越来越多，但那个在世界之窗仰望缩小版埃菲尔铁塔、攥着五毛钱冲向小卖部、听到台风预警就兴奋地贴胶布的少年，一直住在你心里。<br><br>六一快乐，${gameData.playerName}小朋友。<br><br>你永远有资格过儿童节。 🎈`;
}

// 重新开始游戏
function restartGame() {
    // 重置游戏状态
    currentStep = 'intro';
    station = 0;
    subStep = 0;
    gameData.answers = {
        station1: null,
        station2: null,
        station2Detail: null,
        station3: 0,
        station4place: null,
        station4taste: null,
        station5: null
    };
    gameData.year = null;
    
    // 重置UI
    resultScreen.style.display = 'none';
    introScreen.style.display = 'block';
    introScreen.style.opacity = '1';
    typingIntro.innerHTML = '';
    startBtn.classList.add('hidden');
    
    // 重新播放开场动画
    setTimeout(() => {
        playIntro();
    }, 500);
}

// 播放开场动画
function playIntro() {
    const introText = `📟 滴——系统启动中……\n\n检测到玩家身份：${gameData.playerName}小朋友\n\n出生年份：${gameData.birthYear}\n\n籍贯：${gameData.nativePlace}\n\n⚠️ 六一儿童节限时穿越回童年系统已开启！\n\n⚠️ 本系统仅限1986年出生的深圳原住民使用，请如实作答，否则时光机将偏离航线。`;
    
    typeWriter(introText, typingIntro, () => {
        startBtn.classList.remove('hidden');
    });
}

// 初始化
function init() {
    // 事件监听
    startBtn.addEventListener('click', () => {
        introScreen.style.opacity = '0';
        setTimeout(() => {
            introScreen.style.display = 'none';
            gameScreen.style.display = 'block';
            gameScreen.style.opacity = '1';
            station = 1;
            updateProgress();
            station1();
        }, 500);
    });
    
    submitBtn.addEventListener('click', handleInputSubmit);
    
    userInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            handleInputSubmit();
        }
    });
    
    restartBtn.addEventListener('click', restartGame);
    
    closeModal.addEventListener('click', () => {
        imageModal.classList.add('hidden');
    });
    
    // 选项点击处理（用于台词选择）
    optionsContainer.addEventListener('click', (e) => {
        if (e.target.classList.contains('option-btn')) {
            const value = e.target.dataset.value;
            // 处理第2站的台词选择
            if (station === 2 && subStep === 1 && gameData.answers.station2 === 'C') {
                handleLineChoice(value);
            }
        }
    });
    
    // 开始开场动画
    playIntro();
}

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', init);
