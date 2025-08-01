class ParkourGame {
    constructor() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.gameRunning = false;
        this.gameStarted = false;
        
        // 游戏状态
        this.score = 0;
        this.distance = 0;
        this.gameSpeed = 3;
        this.gravity = 0.8;
        
        // 玩家属性
        this.player = {
            x: 100,
            y: 300,
            width: 40,
            height: 60,
            velocityY: 0,
            isJumping: false,
            isSliding: false,
            animFrame: 0,
            animSpeed: 0.2
        };
        
        // 障碍物数组
        this.obstacles = [];
        this.coins = [];
        this.particles = [];
        
        // 背景元素
        this.backgroundElements = [];
        this.clouds = [];
        
        // 输入处理
        this.touchStartY = 0;
        this.touchStartTime = 0;
        this.isLongPress = false;
        
        this.init();
    }
    
    init() {
        this.setupEventListeners();
        this.generateBackground();
        this.gameLoop();
    }
    
    setupEventListeners() {
        // 触摸事件
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            this.touchStartY = touch.clientY;
            this.touchStartTime = Date.now();
            this.isLongPress = false;
            
            if (!this.gameStarted) {
                this.startGame();
            }
        });
        
        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            if (!this.gameRunning) return;
            
            const touchDuration = Date.now() - this.touchStartTime;
            const touch = e.changedTouches[0];
            const touchEndY = touch.clientY;
            const deltaY = touchEndY - this.touchStartY;
            
            if (deltaY > 50) {
                // 向下滑动 - 滑铲
                this.slide();
            } else if (touchDuration > 300) {
                // 长按 - 高跳
                this.highJump();
            } else {
                // 短按 - 普通跳跃
                this.jump();
            }
        });
        
        // 鼠标事件（用于桌面测试）
        this.canvas.addEventListener('click', () => {
            if (!this.gameStarted) {
                this.startGame();
            } else if (this.gameRunning) {
                this.jump();
            }
        });
        
        // 键盘事件
        document.addEventListener('keydown', (e) => {
            if (!this.gameRunning) return;
            
            switch(e.code) {
                case 'Space':
                    e.preventDefault();
                    this.jump();
                    break;
                case 'ArrowUp':
                    e.preventDefault();
                    this.highJump();
                    break;
                case 'ArrowDown':
                    e.preventDefault();
                    this.slide();
                    break;
            }
        });
        
        // 重新开始按钮
        document.getElementById('restartBtn').addEventListener('click', () => {
            this.restart();
        });
    }
    
    startGame() {
        this.gameStarted = true;
        this.gameRunning = true;
        this.score = 0;
        this.distance = 0;
        this.gameSpeed = 3;
        
        // 重置玩家位置
        this.player.y = 300;
        this.player.velocityY = 0;
        this.player.isJumping = false;
        this.player.isSliding = false;
        
        // 清空数组
        this.obstacles = [];
        this.coins = [];
        this.particles = [];
        
        // 隐藏游戏结束界面
        document.getElementById('gameOver').style.display = 'none';
    }
    
    jump() {
        if (!this.player.isJumping && !this.player.isSliding) {
            this.player.velocityY = -15;
            this.player.isJumping = true;
            this.createParticles(this.player.x, this.player.y + this.player.height, '#8FBC8F', 5);
        }
    }
    
    highJump() {
        if (!this.player.isJumping && !this.player.isSliding) {
            this.player.velocityY = -20;
            this.player.isJumping = true;
            this.createParticles(this.player.x, this.player.y + this.player.height, '#FFD700', 8);
        }
    }
    
    slide() {
        if (!this.player.isSliding) {
            this.player.isSliding = true;
            this.player.height = 30;
            this.player.y = 330;
            this.createParticles(this.player.x + this.player.width, this.player.y + this.player.height, '#8FBC8F', 3);
            
            setTimeout(() => {
                this.player.isSliding = false;
                this.player.height = 60;
                if (!this.player.isJumping) {
                    this.player.y = 300;
                }
            }, 800);
        }
    }
    
    updatePlayer() {
        // 重力
        this.player.velocityY += this.gravity;
        this.player.y += this.player.velocityY;
        
        // 地面碰撞
        const groundY = this.player.isSliding ? 330 : 300;
        if (this.player.y >= groundY) {
            this.player.y = groundY;
            this.player.velocityY = 0;
            this.player.isJumping = false;
        }
        
        // 动画帧更新
        this.player.animFrame += this.player.animSpeed;
        if (this.player.animFrame >= 4) {
            this.player.animFrame = 0;
        }
    }
    
    generateObstacles() {
        if (Math.random() < 0.02 + this.gameSpeed * 0.001) {
            const types = ['box', 'spike', 'bird'];
            const type = types[Math.floor(Math.random() * types.length)];
            
            let obstacle = {
                x: this.canvas.width,
                type: type,
                passed: false
            };
            
            switch(type) {
                case 'box':
                    obstacle.y = 280;
                    obstacle.width = 40;
                    obstacle.height = 80;
                    obstacle.color = '#8B4513';
                    break;
                case 'spike':
                    obstacle.y = 340;
                    obstacle.width = 30;
                    obstacle.height = 20;
                    obstacle.color = '#696969';
                    break;
                case 'bird':
                    obstacle.y = 200 + Math.random() * 100;
                    obstacle.width = 35;
                    obstacle.height = 25;
                    obstacle.color = '#FF6347';
                    obstacle.animFrame = 0;
                    break;
            }
            
            this.obstacles.push(obstacle);
        }
    }
    
    generateCoins() {
        if (Math.random() < 0.015) {
            this.coins.push({
                x: this.canvas.width,
                y: 150 + Math.random() * 150,
                width: 20,
                height: 20,
                collected: false,
                animFrame: 0
            });
        }
    }
    
    generateBackground() {
        // 生成云朵
        for (let i = 0; i < 5; i++) {
            this.clouds.push({
                x: Math.random() * this.canvas.width,
                y: 50 + Math.random() * 100,
                size: 30 + Math.random() * 40,
                speed: 0.5 + Math.random() * 0.5
            });
        }
        
        // 生成背景元素
        for (let i = 0; i < 10; i++) {
            this.backgroundElements.push({
                x: Math.random() * this.canvas.width,
                y: 320 + Math.random() * 60,
                width: 20 + Math.random() * 30,
                height: 10 + Math.random() * 20,
                color: `hsl(${120 + Math.random() * 60}, 70%, ${40 + Math.random() * 20}%)`,
                speed: 1 + Math.random()
            });
        }
    }
    
    updateObstacles() {
        this.obstacles.forEach((obstacle, index) => {
            obstacle.x -= this.gameSpeed;
            
            // 鸟类动画
            if (obstacle.type === 'bird') {
                obstacle.animFrame += 0.3;
                obstacle.y += Math.sin(obstacle.animFrame) * 0.5;
            }
            
            // 移除屏幕外的障碍物
            if (obstacle.x + obstacle.width < 0) {
                this.obstacles.splice(index, 1);
            }
            
            // 计分
            if (!obstacle.passed && obstacle.x + obstacle.width < this.player.x) {
                obstacle.passed = true;
                this.score += 10;
            }
        });
    }
    
    updateCoins() {
        this.coins.forEach((coin, index) => {
            coin.x -= this.gameSpeed;
            coin.animFrame += 0.2;
            
            // 移除屏幕外的金币
            if (coin.x + coin.width < 0) {
                this.coins.splice(index, 1);
            }
        });
    }
    
    updateBackground() {
        // 更新云朵
        this.clouds.forEach(cloud => {
            cloud.x -= cloud.speed;
            if (cloud.x + cloud.size < 0) {
                cloud.x = this.canvas.width;
                cloud.y = 50 + Math.random() * 100;
            }
        });
        
        // 更新背景元素
        this.backgroundElements.forEach(element => {
            element.x -= element.speed;
            if (element.x + element.width < 0) {
                element.x = this.canvas.width;
                element.y = 320 + Math.random() * 60;
            }
        });
    }
    
    checkCollisions() {
        // 障碍物碰撞
        this.obstacles.forEach(obstacle => {
            if (this.isColliding(this.player, obstacle)) {
                this.gameOver();
            }
        });
        
        // 金币收集
        this.coins.forEach((coin, index) => {
            if (!coin.collected && this.isColliding(this.player, coin)) {
                coin.collected = true;
                this.score += 50;
                this.createParticles(coin.x, coin.y, '#FFD700', 8);
                this.coins.splice(index, 1);
            }
        });
    }
    
    isColliding(rect1, rect2) {
        return rect1.x < rect2.x + rect2.width &&
               rect1.x + rect1.width > rect2.x &&
               rect1.y < rect2.y + rect2.height &&
               rect1.y + rect1.height > rect2.y;
    }
    
    createParticles(x, y, color, count) {
        for (let i = 0; i < count; i++) {
            this.particles.push({
                x: x,
                y: y,
                velocityX: (Math.random() - 0.5) * 10,
                velocityY: (Math.random() - 0.5) * 10,
                color: color,
                life: 30,
                maxLife: 30
            });
        }
    }
    
    updateParticles() {
        this.particles.forEach((particle, index) => {
            particle.x += particle.velocityX;
            particle.y += particle.velocityY;
            particle.velocityY += 0.3;
            particle.life--;
            
            if (particle.life <= 0) {
                this.particles.splice(index, 1);
            }
        });
    }
    
    drawPlayer() {
        this.ctx.save();
        
        // 玩家身体
        this.ctx.fillStyle = '#FF6B6B';
        this.ctx.fillRect(this.player.x, this.player.y, this.player.width, this.player.height);
        
        // 玩家头部
        this.ctx.fillStyle = '#FFB6C1';
        this.ctx.beginPath();
        this.ctx.arc(this.player.x + this.player.width/2, this.player.y - 10, 15, 0, Math.PI * 2);
        this.ctx.fill();
        
        // 眼睛
        this.ctx.fillStyle = '#000';
        this.ctx.beginPath();
        this.ctx.arc(this.player.x + this.player.width/2 - 5, this.player.y - 12, 2, 0, Math.PI * 2);
        this.ctx.arc(this.player.x + this.player.width/2 + 5, this.player.y - 12, 2, 0, Math.PI * 2);
        this.ctx.fill();
        
        // 跑步动画效果
        if (!this.player.isJumping && !this.player.isSliding) {
            const legOffset = Math.sin(this.player.animFrame * 2) * 5;
            this.ctx.fillStyle = '#FF6B6B';
            this.ctx.fillRect(this.player.x + 5, this.player.y + this.player.height, 8, 15 + legOffset);
            this.ctx.fillRect(this.player.x + this.player.width - 13, this.player.y + this.player.height, 8, 15 - legOffset);
        }
        
        this.ctx.restore();
    }
    
    drawObstacles() {
        this.obstacles.forEach(obstacle => {
            this.ctx.fillStyle = obstacle.color;
            
            if (obstacle.type === 'spike') {
                // 绘制尖刺
                this.ctx.beginPath();
                this.ctx.moveTo(obstacle.x, obstacle.y + obstacle.height);
                this.ctx.lineTo(obstacle.x + obstacle.width/2, obstacle.y);
                this.ctx.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height);
                this.ctx.closePath();
                this.ctx.fill();
            } else if (obstacle.type === 'bird') {
                // 绘制鸟
                this.ctx.save();
                this.ctx.translate(obstacle.x + obstacle.width/2, obstacle.y + obstacle.height/2);
                
                // 身体
                this.ctx.fillStyle = obstacle.color;
                this.ctx.fillRect(-obstacle.width/2, -obstacle.height/2, obstacle.width, obstacle.height);
                
                // 翅膀动画
                const wingFlap = Math.sin(obstacle.animFrame) * 10;
                this.ctx.fillStyle = '#FF4500';
                this.ctx.fillRect(-obstacle.width/2 - 5, -obstacle.height/2 + wingFlap, 10, 5);
                this.ctx.fillRect(obstacle.width/2 - 5, -obstacle.height/2 - wingFlap, 10, 5);
                
                this.ctx.restore();
            } else {
                // 绘制箱子
                this.ctx.fillRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
                
                // 箱子细节
                this.ctx.strokeStyle = '#654321';
                this.ctx.lineWidth = 2;
                this.ctx.strokeRect(obstacle.x, obstacle.y, obstacle.width, obstacle.height);
                this.ctx.beginPath();
                this.ctx.moveTo(obstacle.x + obstacle.width/2, obstacle.y);
                this.ctx.lineTo(obstacle.x + obstacle.width/2, obstacle.y + obstacle.height);
                this.ctx.moveTo(obstacle.x, obstacle.y + obstacle.height/2);
                this.ctx.lineTo(obstacle.x + obstacle.width, obstacle.y + obstacle.height/2);
                this.ctx.stroke();
            }
        });
    }
    
    drawCoins() {
        this.coins.forEach(coin => {
            this.ctx.save();
            this.ctx.translate(coin.x + coin.width/2, coin.y + coin.height/2);
            this.ctx.rotate(coin.animFrame);
            
            // 金币外圈
            this.ctx.fillStyle = '#FFD700';
            this.ctx.beginPath();
            this.ctx.arc(0, 0, coin.width/2, 0, Math.PI * 2);
            this.ctx.fill();
            
            // 金币内圈
            this.ctx.fillStyle = '#FFA500';
            this.ctx.beginPath();
            this.ctx.arc(0, 0, coin.width/3, 0, Math.PI * 2);
            this.ctx.fill();
            
            // 金币符号
            this.ctx.fillStyle = '#FFD700';
            this.ctx.font = '12px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('¥', 0, 4);
            
            this.ctx.restore();
        });
    }
    
    drawBackground() {
        // 绘制云朵
        this.clouds.forEach(cloud => {
            this.ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
            this.ctx.beginPath();
            this.ctx.arc(cloud.x, cloud.y, cloud.size/2, 0, Math.PI * 2);
            this.ctx.arc(cloud.x + cloud.size/3, cloud.y, cloud.size/3, 0, Math.PI * 2);
            this.ctx.arc(cloud.x - cloud.size/3, cloud.y, cloud.size/3, 0, Math.PI * 2);
            this.ctx.fill();
        });
        
        // 绘制背景植物
        this.backgroundElements.forEach(element => {
            this.ctx.fillStyle = element.color;
            this.ctx.fillRect(element.x, element.y, element.width, element.height);
        });
        
        // 绘制地面
        this.ctx.fillStyle = '#8FBC8F';
        this.ctx.fillRect(0, 360, this.canvas.width, 40);
        
        // 地面纹理
        this.ctx.fillStyle = '#7A9A7A';
        for (let i = 0; i < this.canvas.width; i += 20) {
            this.ctx.fillRect(i, 370, 10, 5);
            this.ctx.fillRect(i + 10, 380, 10, 5);
        }
    }
    
    drawParticles() {
        this.particles.forEach(particle => {
            const alpha = particle.life / particle.maxLife;
            this.ctx.fillStyle = particle.color.replace(')', `, ${alpha})`);
            if (!particle.color.includes('rgba')) {
                this.ctx.fillStyle = particle.color;
                this.ctx.globalAlpha = alpha;
            }
            
            this.ctx.beginPath();
            this.ctx.arc(particle.x, particle.y, 3, 0, Math.PI * 2);
            this.ctx.fill();
            
            this.ctx.globalAlpha = 1;
        });
    }
    
    updateGame() {
        if (!this.gameRunning) return;
        
        // 更新距离和速度
        this.distance += this.gameSpeed * 0.1;
        this.gameSpeed += 0.001;
        
        // 更新游戏元素
        this.updatePlayer();
        this.updateObstacles();
        this.updateCoins();
        this.updateBackground();
        this.updateParticles();
        
        // 生成新元素
        this.generateObstacles();
        this.generateCoins();
        
        // 碰撞检测
        this.checkCollisions();
        
        // 更新UI
        document.getElementById('score').textContent = this.score;
        document.getElementById('distance').textContent = Math.floor(this.distance);
    }
    
    render() {
        // 清空画布
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // 绘制游戏元素
        this.drawBackground();
        this.drawCoins();
        this.drawObstacles();
        this.drawPlayer();
        this.drawParticles();
        
        // 绘制开始提示
        if (!this.gameStarted) {
            this.ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            
            this.ctx.fillStyle = 'white';
            this.ctx.font = '36px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.fillText('跑酷大冒险', this.canvas.width/2, this.canvas.height/2 - 50);
            
            this.ctx.font = '20px Arial';
            this.ctx.fillText('点击屏幕开始游戏', this.canvas.width/2, this.canvas.height/2 + 20);
        }
    }
    
    gameOver() {
        this.gameRunning = false;
        
        // 显示游戏结束界面
        document.getElementById('finalScore').textContent = this.score;
        document.getElementById('finalDistance').textContent = Math.floor(this.distance);
        document.getElementById('gameOver').style.display = 'block';
        
        // 创建爆炸效果
        this.createParticles(this.player.x + this.player.width/2, this.player.y + this.player.height/2, '#FF0000', 15);
    }
    
    restart() {
        this.gameStarted = false;
        this.gameRunning = false;
        document.getElementById('gameOver').style.display = 'none';
    }
    
    gameLoop() {
        this.updateGame();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }
}

// 启动游戏
window.addEventListener('load', () => {
    new ParkourGame();
});

// 防止页面滚动
document.addEventListener('touchmove', (e) => {
    e.preventDefault();
}, { passive: false });