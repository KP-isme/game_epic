
var c = document.querySelector(`canvas`)
var ctx = c.getContext(`2d`)
var fps = 1000/60
var timer = setInterval(main, fps)
var campfire = new GameObject(); 
var enemy = new GameObject(); // Enemy is now global
var fuel = 25;                           
var fireActive = true;       
var fuelTickRate = .0375;   //fire strength (lower = more power | higher = less power)

//grass tick amount

var grass = [];   // ← hold many grass objects
var grassCount = 50; // number of grass patches to spawn

//image thing for avatar
var avatarImg = new Image();


//so you can't insta kill enemy
var swordCooldown = 55; // frames until sword can hit again (just for the first one)

function spawnWoodPickup() {
    woodPickup.w = 80;
    woodPickup.h = 80;
    woodPickup.color = "brown";
    woodPickup.setImage("#wood");
    woodPickup.img.scale.x = woodPickup.w / woodPickup.img.w; //this changes when avatart size change too
    woodPickup.img.scale.y = woodPickup.h / woodPickup.img.h;


    woodPickup.x = rand(-400, 400);
    woodPickup.y = rand(-400, 400);

    woodPickup.world = level;
}

function main() {
    ctx.clearRect(0,0,c.width,c.height); 
    state()
}

// Setup
var state;
var button = new GameObject();
var avatar = new GameObject();
var wall = [];
var level = new GameObject();
var sword = new GameObject();
var woodPickup = new GameObject(); 
var wood = 2;
var rPressed = false;

document.addEventListener("keydown", function(e){
    if(e.key === "r" || e.key === "R") rPressed = true; 
});

function init() {
    state = menu
    // Setup menu button
    button.x = c.width/2;      // center of canvas
    button.y = c.height/2;
    button.w = 200;            // width of button
    button.h = 80;             // height of button
    button.color = "blue";     // button color

    avatar.color = `green`;
    avatar.w = 50;
    avatar.h = 50;
    avatar.setImage("#enemyImg");
    avatar.img.scale.x = avatar.w / avatar.img.w; //this changes when avatart size change too
    avatar.img.scale.y = avatar.h / avatar.img.h; //fits no matter what

    level.x = 0; 
    level.y = 0;

    //enemy hp
    enemy.hp = 20; // enemy dies after 3 sword hits

    // Walls
    wall[0]=new GameObject();
    wall[0].h = 20;
    wall[0].w = 10000;
    wall[0].color = `purple`
    wall[0].x = 100;
    wall[0].y = -800
    wall[0].world = level
    wall[1]=new GameObject();
    wall[1].h = 10000;
    wall[1].w = 24;
    wall[1].color = `purple`
    wall[1].x = 700;
    wall[1].y = 200
    wall[1].world = level
    wall[2]=new GameObject();
    wall[2].h = 10000;
    wall[2].w = 24;
    wall[2].color = `purple`
    wall[2].x = -650;
    wall[2].y = 200
    wall[2].world = level
    wall[3]=new GameObject();
    wall[3].w = 10000;
    wall[3].h = 24;
    wall[3].color = `purple`
    wall[3].x = 500
    wall[3].y = 800
    wall[3].world = level

    // Campfire
    campfire.w = 100;
    campfire.h = 100;
    campfire.color = "orange";
    campfire.setImage("#fire");
    campfire.img.scale.x = campfire.w / campfire.img.w; //this changes when avatart size change too
    campfire.img.scale.y = campfire.h / campfire.img.h;
    campfire.x = 0;     
    campfire.y = 0;
    campfire.world = level;


    enemy.color = "red";
    enemy.w = 50;
    enemy.h = 50;
    enemy.x = -50;
    enemy.y = -50;
    enemy.world = level;

    // Use enemy image
    enemy.setImage("#cat");

    // Scale enemy image to fit the size
    enemy.img.scale.x = enemy.w / enemy.img.w;
    enemy.img.scale.y = enemy.h / enemy.img.h;

    sword.color = `#73532A`;
}

init();
spawnWoodPickup(); 

/*---------------Game Screens (states)----------------*/
function menu() {
    if(clicked(button)) {
        state = game;
        button.color = "red";
    }
    button.render()
    
    // Draw "PLAY" text
    ctx.fillStyle = "black";
    ctx.font = "40px Arial";
    ctx.textAlign = "center";
    ctx.fillText("PLAY", button.x + button.world.x, button.y + button.world.y + 15);
}



function win() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "green";
    ctx.font = "60px Arial";
    ctx.fillText("YOU WIN!", 240, 250);
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText("Press R to play again", 270, 300);

    if(rPressed) { //resets everything as it is suppose to
        init();        
        fuel = 25;    
        fireActive = true;
        wood = 2;      
        state = game;  
        rPressed = false; 
    }
}


function lose() {
    ctx.fillStyle = "black";
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.fillStyle = "red";
    ctx.font = "60px Arial";
    ctx.fillText("GAME OVER", 240, 250);
    ctx.fillStyle = "white";
    ctx.font = "30px Arial";
    ctx.fillText("The fire went out...", 270, 300);
    ctx.fillStyle = "white";
    ctx.font = "20px Arial";
    ctx.fillText("Press R to restart", 270, 350);

    if(rPressed) { //same as the first one in win
        init();        
        fuel = 25;    
        fireActive = true;
        wood = 2;      
        state = game;  
        rPressed = false; 
    }
}

function game() {
    //enemy cooldown
    if(swordCooldown > 0) swordCooldown--;


    // Campfire fuel
    if (fuel > 0) {
        fuel -= fuelTickRate;  //if less than 0 for fuel, fire turns off
        if (fuel <= 0) {
            fuel = 0;
            fireActive = false;
        }
    }
    

    // Avatar movement
    sword.x = 10000;
    if(a) avatar.vx += -1;
    if(d) avatar.vx += 1;
    if(w) avatar.vy += -1;
    if(s) avatar.vy += 1;

    if(up){ sword.x = avatar.top().x; sword.y = avatar.top().y; sword.w=12; sword.h=100; }
    if(down){ sword.x = avatar.bottom().x; sword.y = avatar.bottom().y; sword.w=12; sword.h=100; }
    if(left){ sword.x = avatar.left().x; sword.y = avatar.left().y; sword.w=100; sword.h=12; }
    if(right){ sword.x = avatar.right().x; sword.y = avatar.right().y; sword.w=100; sword.h=12; }

    if(swordCooldown <= 0 && sword.overlaps(enemy)) {
        enemy.hp--;          
        swordCooldown = 55; // keep sword "inactive" for frames (whatever it equals)
}

    if(enemy.hp <= 0){
        state = win;      // player wins
}


    avatar.vx *= .85;
    avatar.vy *= .85;
    avatar.move();

    var offset = {x: avatar.vx, y: avatar.vy}

    for(let i=0; i<wall.length; i++){
        while(wall[i].isOverPoint(avatar.bottom())){ avatar.vy=0; avatar.y--; offset.y--; }
        while(wall[i].isOverPoint(avatar.top())){ avatar.vy=0; avatar.y++; offset.y++; }
        while(wall[i].isOverPoint(avatar.left())){ avatar.vx=0; avatar.x++; offset.x++; }
        while(wall[i].isOverPoint(avatar.right())){ avatar.vx=0; avatar.x--; offset.x--; }
    }

    // Click campfire
    if(clicked(campfire) && wood > 0){ wood--; fuel += 5; fireActive=true; }

    level.x -= offset.x;
    avatar.x -= offset.x;
    level.y -= offset.y;
    avatar.y -= offset.y;

    if(avatar.overlaps(woodPickup)){
        wood++;
        spawnWoodPickup();
    }

    // Render
    for(let i=0;i<wall.length;i++) wall[i].render();
    sword.render();
    avatar.graphic();
    
    woodPickup.graphic();
    campfire.graphic();

    ctx.fillStyle="white";
    ctx.font="20px Arial";
    ctx.textAlign="center";
    ctx.fillText("Fuel: " + Math.floor(fuel), campfire.x + campfire.world.x, campfire.y + campfire.world.y - 60); //text ontop of fire
    ctx.fillStyle="orange";
    ctx.font="30px Arial";
    ctx.fillText("wood: " + wood, 100, 50); //the wood text

    if(fireActive){
        ctx.save();
        ctx.globalAlpha = 0.5 + Math.random()*0.3;
        ctx.fillStyle="red";
        ctx.beginPath();
        ctx.arc(campfire.x + campfire.world.x, campfire.y + campfire.world.y, 40, 0, Math.PI*2);
        ctx.fill();
        ctx.restore();
    }

// Enemy logic
let dx = (avatar.x + avatar.world.x) - (enemy.x + enemy.world.x);
let dy = (avatar.y + avatar.world.y) - (enemy.y + enemy.world.y);
let distance = Math.sqrt(dx*dx + dy*dy);
let speed = 3; // normal speed

if(!fireActive){
    speed = 9; // faster when fire is out 
}

if(distance > 0){
    enemy.x += (dx / distance) * speed;  //math
    enemy.y += (dy / distance) * speed;
}

if(avatar.overlaps(enemy)) state = lose;

enemy.graphic();

ctx.fillStyle = "white";
ctx.font = "20px Arial";
ctx.textAlign = "center";
ctx.fillText(
    "HP: " + enemy.hp, 
    enemy.x + enemy.world.x + enemy.w/2, // center above enemy
    enemy.y + enemy.world.y - 30          // slightly above enemy so you can see
);

}
