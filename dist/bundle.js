var DinoGame = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // dino_game/offline.ts
  var offline_exports = {};
  __export(offline_exports, {
    Runner: () => Runner
  });

  // mock_chrome.ts
  function assert(condition, msg) {
    if (!condition) {
      throw new Error("Assertion failed: " + (msg || ""));
    }
  }
  var loadTimeData = {
    data: {},
    valueExists(id) {
      return id in this.data;
    },
    getValue(id) {
      return this.data[id];
    },
    getString(id) {
      return this.data[id] || "";
    },
    getBoolean(id) {
      return !!this.data[id];
    },
    getInteger(id) {
      return parseInt(this.data[id], 10);
    }
  };
  window.loadTimeData = loadTimeData;

  // mock_constants.ts
  var HIDDEN_CLASS = "hidden";

  // dino_game/constants.ts
  var IS_IOS = /CriOS/.test(window.navigator.userAgent);
  var IS_HIDPI = window.devicePixelRatio > 1;
  var IS_MOBILE = /Android/.test(window.navigator.userAgent) || IS_IOS;
  var IS_RTL = document.documentElement.dir === "rtl";
  var FPS = 60;
  var DEFAULT_DIMENSIONS = {
    width: 600,
    height: 150
  };

  // dino_game/utils.ts
  function getRandomNum(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function getTimeStamp() {
    return IS_IOS ? (/* @__PURE__ */ new Date()).getTime() : performance.now();
  }

  // dino_game/distance_meter.ts
  var DistanceMeter = class {
    achievement = false;
    canvas;
    canvasCtx;
    image;
    spritePos;
    x = 0;
    y = 5;
    maxScore = 0;
    highScore = "0";
    digits = [];
    defaultString = "";
    flashTimer = 0;
    flashIterations = 0;
    flashingRafId = null;
    highScoreBounds = null;
    highScoreFlashing = false;
    maxScoreUnits = 5 /* MAX_DISTANCE_UNITS */;
    canvasWidth;
    frameTimeStamp;
    /**
     * Handles displaying the distance meter.
     */
    constructor(canvas, spritePos, canvasWidth, imageSpriteProvider) {
      this.canvas = canvas;
      const canvasContext = canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.image = imageSpriteProvider.getRunnerImageSprite();
      this.spritePos = spritePos;
      this.canvasWidth = canvasWidth;
      this.init(canvasWidth);
    }
    /**
     * Initialise the distance meter to '00000'.
     * @param width Canvas width in px.
     */
    init(width) {
      let maxDistanceStr = "";
      this.calcXpos(width);
      this.maxScore = this.maxScoreUnits;
      for (let i = 0; i < this.maxScoreUnits; i++) {
        this.draw(i, 0);
        this.defaultString += "0";
        maxDistanceStr += "9";
      }
      this.maxScore = parseInt(maxDistanceStr, 10);
    }
    /**
     * Calculate the xPos in the canvas.
     */
    calcXpos(canvasWidth) {
      this.x = canvasWidth - 11 /* DEST_WIDTH */ * (this.maxScoreUnits + 1);
    }
    /**
     * Draw a digit to canvas.
     * @param digitPos Position of the digit.
     * @param value Digit value 0-9.
     * @param highScore Whether drawing the high score.
     */
    draw(digitPos, value, highScore) {
      let sourceWidth = 10 /* WIDTH */;
      let sourceHeight = 13 /* HEIGHT */;
      let sourceX = 10 /* WIDTH */ * value;
      let sourceY = 0;
      const targetX = digitPos * 11 /* DEST_WIDTH */;
      const targetY = this.y;
      const targetWidth = 10 /* WIDTH */;
      const targetHeight = 13 /* HEIGHT */;
      if (IS_HIDPI) {
        sourceWidth *= 2;
        sourceHeight *= 2;
        sourceX *= 2;
      }
      sourceX += this.spritePos.x;
      sourceY += this.spritePos.y;
      this.canvasCtx.save();
      if (IS_RTL) {
        const translateX = highScore ? this.canvasWidth - 10 /* WIDTH */ * (this.maxScoreUnits + 3) : this.canvasWidth - 10 /* WIDTH */;
        this.canvasCtx.translate(translateX, this.y);
        this.canvasCtx.scale(-1, 1);
      } else {
        const highScoreX = this.x - this.maxScoreUnits * 2 * 10 /* WIDTH */;
        this.canvasCtx.translate(highScore ? highScoreX : this.x, this.y);
      }
      this.canvasCtx.drawImage(
        this.image,
        sourceX,
        sourceY,
        sourceWidth,
        sourceHeight,
        targetX,
        targetY,
        targetWidth,
        targetHeight
      );
      this.canvasCtx.restore();
    }
    /**
     * Covert pixel distance to a 'real' distance.
     * @param distance Pixel distance ran.
     * @return The 'real' distance ran.
     */
    getActualDistance(distance) {
      return distance ? Math.round(distance * 0.025 /* COEFFICIENT */) : 0;
    }
    /**
     * Update the distance meter.
     * @return Whether the achievement sound fx should be played.
     */
    update(deltaTime, distance) {
      let paint = true;
      let playSound = false;
      if (!this.achievement) {
        distance = this.getActualDistance(distance);
        if (distance > this.maxScore && this.maxScoreUnits === 5 /* MAX_DISTANCE_UNITS */) {
          this.maxScoreUnits++;
          this.maxScore = parseInt(this.maxScore + "9", 10);
        }
        if (distance > 0) {
          if (distance % 100 /* ACHIEVEMENT_DISTANCE */ === 0) {
            this.achievement = true;
            this.flashTimer = 0;
            playSound = true;
          }
          const distanceStr = (this.defaultString + distance).substr(-this.maxScoreUnits);
          this.digits = distanceStr.split("");
        } else {
          this.digits = this.defaultString.split("");
        }
      } else {
        if (this.flashIterations <= 3 /* FLASH_ITERATIONS */) {
          this.flashTimer += deltaTime;
          if (this.flashTimer < 250 /* FLASH_DURATION */) {
            paint = false;
          } else if (this.flashTimer > 250 /* FLASH_DURATION */ * 2) {
            this.flashTimer = 0;
            this.flashIterations++;
          }
        } else {
          this.achievement = false;
          this.flashIterations = 0;
          this.flashTimer = 0;
        }
      }
      if (paint) {
        for (let i = this.digits.length - 1; i >= 0; i--) {
          this.draw(i, parseInt(this.digits[i], 10));
        }
      }
      this.drawHighScore();
      return playSound;
    }
    /**
     * Draw the high score.
     */
    drawHighScore() {
      if (this.highScore.length > 0) {
        this.canvasCtx.save();
        this.canvasCtx.globalAlpha = 0.8;
        for (let i = this.highScore.length - 1; i >= 0; i--) {
          const characterToDraw = this.highScore[i];
          let characterSpritePosition = parseInt(characterToDraw, 10);
          if (isNaN(characterSpritePosition)) {
            switch (characterToDraw) {
              case "H":
                characterSpritePosition = 10;
                break;
              case "I":
                characterSpritePosition = 11;
                break;
              // Any other character is ignored.
              default:
                continue;
            }
          }
          this.draw(i, characterSpritePosition, true);
        }
        this.canvasCtx.restore();
      }
    }
    /**
     * Set the highscore as a string.
     * @param distance Distance ran in pixels.
     */
    setHighScore(distance) {
      distance = this.getActualDistance(distance);
      const highScoreStr = (this.defaultString + distance).substr(-this.maxScoreUnits);
      this.highScore = "HI " + highScoreStr;
    }
    /**
     * Whether a clicked is in the high score area.
     * @return Whether the click was in the high score bounds.
     */
    hasClickedOnHighScore(e) {
      let x = 0;
      let y = 0;
      if (e instanceof TouchEvent) {
        const canvasBounds = this.canvas.getBoundingClientRect();
        x = e.touches[0].clientX - canvasBounds.left;
        y = e.touches[0].clientY - canvasBounds.top;
      } else if (e instanceof MouseEvent) {
        x = e.offsetX;
        y = e.offsetY;
      }
      this.highScoreBounds = this.getHighScoreBounds();
      return x >= this.highScoreBounds.x && x <= this.highScoreBounds.x + this.highScoreBounds.width && y >= this.highScoreBounds.y && y <= this.highScoreBounds.y + this.highScoreBounds.height;
    }
    /**
     * Get the bounding box for the high score.
     */
    getHighScoreBounds() {
      return {
        x: this.x - this.maxScoreUnits * 2 * 10 /* WIDTH */ - 4 /* HIGH_SCORE_HIT_AREA_PADDING */,
        y: this.y,
        width: 10 /* WIDTH */ * (this.highScore.length + 1) + 4 /* HIGH_SCORE_HIT_AREA_PADDING */,
        height: 13 /* HEIGHT */ + 4 /* HIGH_SCORE_HIT_AREA_PADDING */ * 2
      };
    }
    /**
     * Animate flashing the high score to indicate ready for resetting.
     * The flashing stops following distanceMeterConfig.FLASH_ITERATIONS x 2
     * flashes.
     */
    flashHighScore() {
      const now = getTimeStamp();
      const deltaTime = now - (this.frameTimeStamp || now);
      let paint = true;
      this.frameTimeStamp = now;
      if (this.flashIterations > 3 /* FLASH_ITERATIONS */ * 2) {
        this.cancelHighScoreFlashing();
        return;
      }
      this.flashTimer += deltaTime;
      if (this.flashTimer < 250 /* FLASH_DURATION */) {
        paint = false;
      } else if (this.flashTimer > 250 /* FLASH_DURATION */ * 2) {
        this.flashTimer = 0;
        this.flashIterations++;
      }
      if (paint) {
        this.drawHighScore();
      } else {
        this.clearHighScoreBounds();
      }
      this.flashingRafId = requestAnimationFrame(this.flashHighScore.bind(this));
    }
    /**
     * Draw empty rectangle over high score.
     */
    clearHighScoreBounds() {
      assert(this.highScoreBounds);
      this.canvasCtx.save();
      this.canvasCtx.fillStyle = "#fff";
      this.canvasCtx.rect(
        this.highScoreBounds.x,
        this.highScoreBounds.y,
        this.highScoreBounds.width,
        this.highScoreBounds.height
      );
      this.canvasCtx.fill();
      this.canvasCtx.restore();
    }
    /**
     * Starts the flashing of the high score.
     */
    startHighScoreFlashing() {
      this.highScoreFlashing = true;
      this.flashHighScore();
    }
    /**
     * Whether high score is flashing.
     */
    isHighScoreFlashing() {
      return this.highScoreFlashing;
    }
    /**
     * Stop flashing the high score.
     */
    cancelHighScoreFlashing() {
      if (this.flashingRafId) {
        cancelAnimationFrame(this.flashingRafId);
      }
      this.flashIterations = 0;
      this.flashTimer = 0;
      this.highScoreFlashing = false;
      this.clearHighScoreBounds();
      this.drawHighScore();
    }
    /**
     * Clear the high score.
     */
    resetHighScore() {
      this.setHighScore(0);
      this.cancelHighScoreFlashing();
    }
    /**
     * Reset the distance meter back to '00000'.
     */
    reset() {
      this.update(0, 0);
      this.achievement = false;
    }
  };

  // dino_game/offline_sprite_definitions.ts
  var GAME_TYPE = [];
  var CollisionBox = class {
    x;
    y;
    width;
    height;
    constructor(x, y, width, height) {
      this.x = x;
      this.y = y;
      this.width = width;
      this.height = height;
    }
  };
  var spriteDefinitionByType = {
    original: {
      ldpi: {
        backgroundEl: { x: 86, y: 2 },
        cactusLarge: { x: 332, y: 2 },
        cactusSmall: { x: 228, y: 2 },
        obstacle2: { x: 332, y: 2 },
        obstacle: { x: 228, y: 2 },
        cloud: { x: 86, y: 2 },
        horizon: { x: 2, y: 54 },
        moon: { x: 484, y: 2 },
        pterodactyl: { x: 134, y: 2 },
        restart: { x: 2, y: 68 },
        textSprite: { x: 655, y: 2 },
        tRex: { x: 848, y: 2 },
        star: { x: 645, y: 2 },
        collectable: { x: 0, y: 0 },
        altGameEnd: { x: 32, y: 0 }
      },
      hdpi: {
        backgroundEl: { x: 166, y: 2 },
        cactusLarge: { x: 652, y: 2 },
        cactusSmall: { x: 446, y: 2 },
        obstacle2: { x: 652, y: 2 },
        obstacle: { x: 446, y: 2 },
        cloud: { x: 166, y: 2 },
        horizon: { x: 2, y: 104 },
        moon: { x: 954, y: 2 },
        pterodactyl: { x: 260, y: 2 },
        restart: { x: 2, y: 130 },
        textSprite: { x: 1294, y: 2 },
        tRex: { x: 1678, y: 2 },
        star: { x: 1276, y: 2 },
        collectable: { x: 0, y: 0 },
        altGameEnd: { x: 64, y: 0 }
      },
      maxGapCoefficient: 1.5,
      maxObstacleLength: 3,
      hasClouds: true,
      bottomPad: 10,
      obstacles: [
        {
          type: "cactusSmall",
          width: 17,
          height: 35,
          yPos: 105,
          multipleSpeed: 4,
          minGap: 120,
          minSpeed: 0,
          collisionBoxes: [
            { x: 0, y: 7, width: 5, height: 27 },
            { x: 4, y: 0, width: 6, height: 34 },
            { x: 10, y: 4, width: 7, height: 14 }
          ]
        },
        {
          type: "cactusLarge",
          width: 25,
          height: 50,
          yPos: 90,
          multipleSpeed: 7,
          minGap: 120,
          minSpeed: 0,
          collisionBoxes: [
            { x: 0, y: 12, width: 7, height: 38 },
            { x: 8, y: 0, width: 7, height: 49 },
            { x: 13, y: 10, width: 10, height: 38 }
          ]
        },
        {
          type: "pterodactyl",
          width: 46,
          height: 40,
          yPos: [100, 75, 50],
          // Variable height.
          yPosMobile: [100, 50],
          // Variable height mobile.
          multipleSpeed: 999,
          minSpeed: 8.5,
          minGap: 150,
          collisionBoxes: [
            { x: 15, y: 15, width: 16, height: 5 },
            { x: 18, y: 21, width: 24, height: 6 },
            { x: 2, y: 14, width: 4, height: 3 },
            { x: 6, y: 10, width: 4, height: 7 },
            { x: 10, y: 8, width: 6, height: 9 }
          ],
          numFrames: 2,
          frameRate: 1e3 / 6,
          speedOffset: 0.8
        },
        {
          type: "collectable",
          width: 31,
          height: 24,
          yPos: 104,
          multipleSpeed: 1e3,
          minGap: 9999,
          minSpeed: 0,
          collisionBoxes: [
            { x: 0, y: 0, width: 32, height: 25 }
          ]
        }
      ],
      backgroundEl: {
        "CLOUD": {
          height: 14,
          offset: 4,
          width: 46,
          xPos: 1,
          fixed: false
        }
      },
      backgroundElConfig: {
        maxBgEls: 1,
        maxGap: 400,
        minGap: 100,
        pos: 0,
        speed: 0.5,
        yPos: 125
      },
      lines: [
        { sourceX: 2, sourceY: 52, width: 600, height: 12, yPos: 127 }
      ],
      altGameOverTextConfig: {
        textX: 32,
        textY: 0,
        textWidth: 246,
        textHeight: 17,
        flashDuration: 1500,
        flashing: false
      }
    }
  };

  // dino_game/game_over_panel.ts
  var RESTART_ANIM_DURATION = 875;
  var LOGO_PAUSE_DURATION = 875;
  var FLASH_ITERATIONS = 5;
  var animConfig = {
    frames: [0, 36, 72, 108, 144, 180, 216, 252],
    msPerFrame: RESTART_ANIM_DURATION / 8
  };
  var defaultPanelDimensions = {
    textX: 0,
    textY: 13,
    textWidth: 191,
    textHeight: 11,
    restartWidth: 36,
    restartHeight: 32
  };
  var GameOverPanel = class {
    canvasCtx;
    canvasDimensions;
    textImgPos;
    restartImgPos;
    imageSpriteProvider;
    altGameEndImgPos;
    altGameModeActive;
    frameTimeStamp = 0;
    animTimer = 0;
    currentFrame = 0;
    gameOverRafId = null;
    flashTimer = 0;
    flashCounter = 0;
    originalText = true;
    /**
     * Game over panel.
     */
    constructor(canvas, textImgPos, restartImgPos, dimensions, imageSpriteProvider, altGameEndImgPos, altGameActive) {
      const canvasContext = canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.canvasDimensions = dimensions;
      this.textImgPos = textImgPos;
      this.restartImgPos = restartImgPos;
      this.imageSpriteProvider = imageSpriteProvider;
      this.altGameEndImgPos = altGameEndImgPos ?? null;
      this.altGameModeActive = altGameActive ?? false;
    }
    /**
     * Update the panel dimensions.
     * @param width New canvas width.
     * @param height Optional new canvas height.
     */
    updateDimensions(width, height) {
      this.canvasDimensions.width = width;
      if (height) {
        this.canvasDimensions.height = height;
      }
      this.currentFrame = animConfig.frames.length - 1;
    }
    drawGameOverText(dimensions, useAltText) {
      const centerX = this.canvasDimensions.width / 2;
      let textSourceX = dimensions.textX;
      let textSourceY = dimensions.textY;
      let textSourceWidth = dimensions.textWidth;
      let textSourceHeight = dimensions.textHeight;
      const textTargetX = Math.round(centerX - dimensions.textWidth / 2);
      const textTargetY = Math.round((this.canvasDimensions.height - 25) / 3);
      const textTargetWidth = dimensions.textWidth;
      const textTargetHeight = dimensions.textHeight;
      if (IS_HIDPI) {
        textSourceY *= 2;
        textSourceX *= 2;
        textSourceWidth *= 2;
        textSourceHeight *= 2;
      }
      if (!useAltText) {
        textSourceX += this.textImgPos.x;
        textSourceY += this.textImgPos.y;
      }
      const spriteSource = useAltText ? this.imageSpriteProvider.getAltCommonImageSprite() : this.imageSpriteProvider.getOrigImageSprite();
      assert(spriteSource);
      this.canvasCtx.save();
      if (IS_RTL) {
        this.canvasCtx.translate(this.canvasDimensions.width, 0);
        this.canvasCtx.scale(-1, 1);
      }
      this.canvasCtx.drawImage(
        spriteSource,
        textSourceX,
        textSourceY,
        textSourceWidth,
        textSourceHeight,
        textTargetX,
        textTargetY,
        textTargetWidth,
        textTargetHeight
      );
      this.canvasCtx.restore();
    }
    /**
     * Draw additional adornments for alternative game types.
     */
    drawAltGameElements(tRex) {
      const spriteDefinition = this.imageSpriteProvider.getSpriteDefinition();
      if (this.altGameModeActive && spriteDefinition) {
        assert(this.altGameEndImgPos);
        const altGameEndConfig = spriteDefinition.altGameEndConfig;
        assert(altGameEndConfig);
        let altGameEndSourceWidth = altGameEndConfig.width;
        let altGameEndSourceHeight = altGameEndConfig.height;
        const altGameEndTargetX = tRex.xPos + altGameEndConfig.xOffset;
        const altGameEndTargetY = tRex.yPos + altGameEndConfig.yOffset;
        if (IS_HIDPI) {
          altGameEndSourceWidth *= 2;
          altGameEndSourceHeight *= 2;
        }
        const altCommonImageSprite = this.imageSpriteProvider.getAltCommonImageSprite();
        assert(altCommonImageSprite);
        this.canvasCtx.drawImage(
          altCommonImageSprite,
          this.altGameEndImgPos.x,
          this.altGameEndImgPos.y,
          altGameEndSourceWidth,
          altGameEndSourceHeight,
          altGameEndTargetX,
          altGameEndTargetY,
          altGameEndConfig.width,
          altGameEndConfig.height
        );
      }
    }
    /**
     * Draw restart button.
     */
    drawRestartButton() {
      const dimensions = defaultPanelDimensions;
      let framePosX = animConfig.frames[this.currentFrame];
      let restartSourceWidth = dimensions.restartWidth;
      let restartSourceHeight = dimensions.restartHeight;
      const restartTargetX = this.canvasDimensions.width / 2 - dimensions.restartHeight / 2;
      const restartTargetY = this.canvasDimensions.height / 2;
      if (IS_HIDPI) {
        restartSourceWidth *= 2;
        restartSourceHeight *= 2;
        framePosX *= 2;
      }
      this.canvasCtx.save();
      if (IS_RTL) {
        this.canvasCtx.translate(this.canvasDimensions.width, 0);
        this.canvasCtx.scale(-1, 1);
      }
      const origImageSprite = this.imageSpriteProvider.getOrigImageSprite();
      this.canvasCtx.drawImage(
        origImageSprite,
        this.restartImgPos.x + framePosX,
        this.restartImgPos.y,
        restartSourceWidth,
        restartSourceHeight,
        restartTargetX,
        restartTargetY,
        dimensions.restartWidth,
        dimensions.restartHeight
      );
      this.canvasCtx.restore();
    }
    /**
     * Draw the panel.
     */
    draw(altGameModeActive, tRex) {
      if (altGameModeActive) {
        this.altGameModeActive = altGameModeActive;
      }
      this.drawGameOverText(defaultPanelDimensions, false);
      this.drawRestartButton();
      if (tRex) {
        this.drawAltGameElements(tRex);
      }
      this.update();
    }
    /**
     * Update animation frames.
     */
    update() {
      const now = getTimeStamp();
      const deltaTime = now - (this.frameTimeStamp || now);
      this.frameTimeStamp = now;
      this.animTimer += deltaTime;
      this.flashTimer += deltaTime;
      if (this.currentFrame === 0 && this.animTimer > LOGO_PAUSE_DURATION) {
        this.animTimer = 0;
        this.currentFrame++;
        this.drawRestartButton();
      } else if (this.currentFrame > 0 && this.currentFrame < animConfig.frames.length) {
        if (this.animTimer >= animConfig.msPerFrame) {
          this.currentFrame++;
          this.drawRestartButton();
        }
      } else if (!this.altGameModeActive && this.currentFrame === animConfig.frames.length) {
        this.reset();
        return;
      }
      if (this.altGameModeActive && spriteDefinitionByType.original.altGameOverTextConfig) {
        const altTextConfig = spriteDefinitionByType.original.altGameOverTextConfig;
        if (altTextConfig.flashing) {
          if (this.flashCounter < FLASH_ITERATIONS && this.flashTimer > altTextConfig.flashDuration) {
            this.flashTimer = 0;
            this.originalText = !this.originalText;
            this.clearGameOverTextBounds();
            if (this.originalText) {
              this.drawGameOverText(defaultPanelDimensions, false);
              this.flashCounter++;
            } else {
              this.drawGameOverText(altTextConfig, true);
            }
          } else if (this.flashCounter >= FLASH_ITERATIONS) {
            this.reset();
            return;
          }
        } else {
          this.clearGameOverTextBounds(altTextConfig);
          this.drawGameOverText(altTextConfig, true);
        }
      }
      this.gameOverRafId = requestAnimationFrame(this.update.bind(this));
    }
    /**
     * Clear game over text.
     * @param dimensions Game over text config.
     */
    clearGameOverTextBounds(dimensions = defaultPanelDimensions) {
      this.canvasCtx.save();
      this.canvasCtx.clearRect(
        Math.round(
          this.canvasDimensions.width / 2 - dimensions.textWidth / 2
        ),
        Math.round((this.canvasDimensions.height - 25) / 3),
        dimensions.textWidth,
        dimensions.textHeight + 4
      );
      this.canvasCtx.restore();
    }
    reset() {
      if (this.gameOverRafId) {
        cancelAnimationFrame(this.gameOverRafId);
        this.gameOverRafId = null;
      }
      this.animTimer = 0;
      this.frameTimeStamp = 0;
      this.currentFrame = 0;
      this.flashTimer = 0;
      this.flashCounter = 0;
      this.originalText = true;
    }
  };

  // dino_game/generated_sound_fx.ts
  var GeneratedSoundFx = class {
    constructor() {
      this.context = new AudioContext();
      if (IS_IOS) {
        this.context.onstatechange = () => {
          if (this.context.state !== "running") {
            this.context.resume();
          }
        };
        this.context.resume();
      }
      this.panner = this.context.createStereoPanner ? this.context.createStereoPanner() : null;
    }
    context;
    panner = null;
    bgSoundIntervalId = null;
    stopAll() {
      this.cancelFootSteps();
    }
    /**
     * Play oscillators at certain frequency and for a certain time.
     */
    playNote(frequency, startTime, duration, vol = 0.01, pan = 0) {
      const osc1 = this.context.createOscillator();
      const osc2 = this.context.createOscillator();
      const volume = this.context.createGain();
      osc1.type = "triangle";
      osc2.type = "triangle";
      volume.gain.value = 0.1;
      if (this.panner) {
        this.panner.pan.value = pan;
        osc1.connect(volume).connect(this.panner);
        osc2.connect(volume).connect(this.panner);
        this.panner.connect(this.context.destination);
      } else {
        osc1.connect(volume);
        osc2.connect(volume);
        volume.connect(this.context.destination);
      }
      osc1.frequency.value = frequency + 1;
      osc2.frequency.value = frequency - 2;
      volume.gain.setValueAtTime(vol, startTime + duration - 0.05);
      volume.gain.linearRampToValueAtTime(1e-5, startTime + duration);
      osc1.start(startTime);
      osc2.start(startTime);
      osc1.stop(startTime + duration);
      osc2.stop(startTime + duration);
    }
    background() {
      const now = this.context.currentTime;
      this.playNote(493.883, now, 0.116);
      this.playNote(659.255, now + 0.116, 0.232);
      this.loopFootSteps();
    }
    loopFootSteps() {
      if (!this.bgSoundIntervalId) {
        this.bgSoundIntervalId = setInterval(() => {
          this.playNote(73.42, this.context.currentTime, 0.05, 0.16);
          this.playNote(69.3, this.context.currentTime + 0.116, 0.116, 0.16);
        }, 280);
      }
    }
    cancelFootSteps() {
      if (this.bgSoundIntervalId) {
        clearInterval(this.bgSoundIntervalId);
        this.bgSoundIntervalId = null;
        this.playNote(103.83, this.context.currentTime, 0.232, 0.02);
        this.playNote(116.54, this.context.currentTime + 0.116, 0.232, 0.02);
      }
    }
    collect() {
      this.cancelFootSteps();
      const now = this.context.currentTime;
      this.playNote(830.61, now, 0.116);
      this.playNote(1318.51, now + 0.116, 0.232);
    }
    jump() {
      const now = this.context.currentTime;
      this.playNote(659.25, now, 0.116, 0.3, -0.6);
      this.playNote(880, now + 0.116, 0.232, 0.3, -0.6);
    }
  };

  // dino_game/background_el.ts
  var globalConfig = {
    maxBgEls: 0,
    maxGap: 0,
    minGap: 0,
    msPerFrame: 0,
    pos: 0,
    speed: 0,
    yPos: 0
  };
  function getGlobalConfig() {
    return globalConfig;
  }
  function setGlobalConfig(config) {
    globalConfig = config;
  }
  var BackgroundEl = class {
    gap;
    xPos;
    remove = false;
    canvas;
    canvasCtx;
    spritePos;
    yPos = 0;
    type;
    animTimer = 0;
    spriteConfig;
    switchFrames = false;
    imageSpriteProvider;
    /**
     * Background item.
     * Similar to cloud, without random y position.
     */
    constructor(canvas, spritePos, containerWidth, type, imageSpriteProvider) {
      this.canvas = canvas;
      const canvasContext = this.canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.spritePos = spritePos;
      this.imageSpriteProvider = imageSpriteProvider;
      this.xPos = containerWidth;
      this.type = type;
      this.gap = getRandomNum(getGlobalConfig().minGap, getGlobalConfig().maxGap);
      const spriteConfig = imageSpriteProvider.getSpriteDefinition().backgroundEl[this.type];
      assert(spriteConfig);
      this.spriteConfig = spriteConfig;
      this.init();
    }
    /**
     * Initialise the element setting the y position.
     */
    init() {
      if (this.spriteConfig.fixed) {
        assert(this.spriteConfig.fixedXPos);
        this.xPos = this.spriteConfig.fixedXPos;
      }
      this.yPos = getGlobalConfig().yPos - this.spriteConfig.height + this.spriteConfig.offset;
      this.draw();
    }
    /**
     * Draw the element.
     */
    draw() {
      this.canvasCtx.save();
      let sourceWidth = this.spriteConfig.width;
      let sourceHeight = this.spriteConfig.height;
      let sourceX = this.spriteConfig.xPos;
      const outputWidth = sourceWidth;
      const outputHeight = sourceHeight;
      const imageSprite = this.imageSpriteProvider.getRunnerImageSprite();
      assert(imageSprite);
      if (IS_HIDPI) {
        sourceWidth *= 2;
        sourceHeight *= 2;
        sourceX *= 2;
      }
      this.canvasCtx.drawImage(
        imageSprite,
        sourceX,
        this.spritePos.y,
        sourceWidth,
        sourceHeight,
        this.xPos,
        this.yPos,
        outputWidth,
        outputHeight
      );
      this.canvasCtx.restore();
    }
    /**
     * Update the background element position.
     */
    update(speed) {
      if (!this.remove) {
        if (this.spriteConfig.fixed) {
          const globalConfig2 = getGlobalConfig();
          assert(globalConfig2.msPerFrame);
          this.animTimer += speed;
          if (this.animTimer > globalConfig2.msPerFrame) {
            this.animTimer = 0;
            this.switchFrames = !this.switchFrames;
          }
          if (this.spriteConfig.fixedYPos1 && this.spriteConfig.fixedYPos2) {
            this.yPos = this.switchFrames ? this.spriteConfig.fixedYPos1 : this.spriteConfig.fixedYPos2;
          }
        } else {
          this.xPos -= getGlobalConfig().speed;
        }
        this.draw();
        if (!this.isVisible()) {
          this.remove = true;
        }
      }
    }
    /**
     * Check if the element is visible on the stage.
     */
    isVisible() {
      return this.xPos + this.spriteConfig.width > 0;
    }
  };

  // dino_game/cloud.ts
  var Cloud = class {
    gap;
    xPos;
    remove = false;
    yPos = 0;
    canvasCtx;
    spritePos;
    imageSpriteProvider;
    /**
     * Cloud background item.
     * Similar to an obstacle object but without collision boxes.
     */
    constructor(canvas, spritePos, containerWidth, imageSpriteProvider) {
      const canvasContext = canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.xPos = containerWidth;
      this.spritePos = spritePos;
      this.imageSpriteProvider = imageSpriteProvider;
      this.gap = getRandomNum(100 /* MIN_CLOUD_GAP */, 400 /* MAX_CLOUD_GAP */);
      this.init();
    }
    /**
     * Initialise the cloud. Sets the Cloud height.
     */
    init() {
      this.yPos = getRandomNum(30 /* MAX_SKY_LEVEL */, 71 /* MIN_SKY_LEVEL */);
      this.draw();
    }
    /**
     * Draw the cloud.
     */
    draw() {
      const runnerImageSprite = this.imageSpriteProvider.getRunnerImageSprite();
      this.canvasCtx.save();
      let sourceWidth = 46 /* WIDTH */;
      let sourceHeight = 14 /* HEIGHT */;
      const outputWidth = sourceWidth;
      const outputHeight = sourceHeight;
      if (IS_HIDPI) {
        sourceWidth = sourceWidth * 2;
        sourceHeight = sourceHeight * 2;
      }
      this.canvasCtx.drawImage(
        runnerImageSprite,
        this.spritePos.x,
        this.spritePos.y,
        sourceWidth,
        sourceHeight,
        this.xPos,
        this.yPos,
        outputWidth,
        outputHeight
      );
      this.canvasCtx.restore();
    }
    /**
     * Update the cloud position.
     */
    update(speed) {
      if (!this.remove) {
        this.xPos -= Math.ceil(speed);
        this.draw();
        if (!this.isVisible()) {
          this.remove = true;
        }
      }
    }
    /**
     * Check if the cloud is visible on the stage.
     */
    isVisible() {
      return this.xPos + 46 /* WIDTH */ > 0;
    }
  };

  // dino_game/horizon_line.ts
  var HorizonLine = class {
    canvasCtx;
    xPos;
    yPos = 0;
    bumpThreshold = 0.5;
    sourceXPos;
    spritePos;
    sourceDimensions;
    dimensions;
    imageSpriteProvider;
    /**
     * Horizon Line.
     * Consists of two connecting lines. Randomly assigns a flat / bumpy horizon.
     */
    constructor(canvas, lineConfig, imageSpriteProvider) {
      let sourceX = lineConfig.sourceX;
      let sourceY = lineConfig.sourceY;
      if (IS_HIDPI) {
        sourceX *= 2;
        sourceY *= 2;
      }
      this.spritePos = { x: sourceX, y: sourceY };
      const canvasContext = canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.dimensions = { width: lineConfig.width, height: lineConfig.height };
      this.imageSpriteProvider = imageSpriteProvider;
      this.sourceXPos = [this.spritePos.x, this.spritePos.x + this.dimensions.width];
      this.xPos = [0, this.dimensions.width];
      this.yPos = lineConfig.yPos;
      this.sourceDimensions = {
        height: lineConfig.height,
        width: lineConfig.width
      };
      if (IS_HIDPI) {
        this.sourceDimensions.width = lineConfig.width * 2;
        this.sourceDimensions.height = lineConfig.height * 2;
      }
      this.draw();
    }
    /**
     * Return the crop x position of a type.
     */
    getRandomType() {
      return Math.random() > this.bumpThreshold ? this.dimensions.width : 0;
    }
    /**
     * Draw the horizon line.
     */
    draw() {
      const runnerImageSprite = this.imageSpriteProvider.getRunnerImageSprite();
      assert(runnerImageSprite);
      this.canvasCtx.drawImage(
        runnerImageSprite,
        this.sourceXPos[0],
        this.spritePos.y,
        this.sourceDimensions.width,
        this.sourceDimensions.height,
        this.xPos[0],
        this.yPos,
        this.dimensions.width,
        this.dimensions.height
      );
      this.canvasCtx.drawImage(
        runnerImageSprite,
        this.sourceXPos[1],
        this.spritePos.y,
        this.sourceDimensions.width,
        this.sourceDimensions.height,
        this.xPos[1],
        this.yPos,
        this.dimensions.width,
        this.dimensions.height
      );
    }
    /**
     * Update the x position of an individual piece of the line.
     */
    updatexPos(pos, increment) {
      const line1 = pos;
      const line2 = pos === 0 ? 1 : 0;
      this.xPos[line1] -= increment;
      this.xPos[line2] = this.xPos[line1] + this.dimensions.width;
      if (this.xPos[line1] <= -this.dimensions.width) {
        this.xPos[line1] += this.dimensions.width * 2;
        this.xPos[line2] = this.xPos[line1] - this.dimensions.width;
        this.sourceXPos[line1] = this.getRandomType() + this.spritePos.x;
      }
    }
    /**
     * Update the horizon line.
     */
    update(deltaTime, speed) {
      const increment = Math.floor(speed * (FPS / 1e3) * deltaTime);
      this.updatexPos(this.xPos[0] <= 0 ? 0 : 1, increment);
      this.draw();
    }
    /**
     * Reset horizon to the starting position.
     */
    reset() {
      this.xPos[0] = 0;
      this.xPos[1] = this.dimensions.width;
    }
  };

  // dino_game/night_mode.ts
  var PHASES = [140, 120, 100, 60, 40, 20, 0];
  var NightMode = class {
    spritePos;
    canvasCtx;
    xPos = 0;
    yPos = 30;
    currentPhase = 0;
    opacity = 0;
    containerWidth;
    stars = new Array(2 /* NUM_STARS */);
    drawStars = false;
    imageSpriteProvider;
    /**
     * Nightmode shows a moon and stars on the horizon.
     */
    constructor(canvas, spritePos, containerWidth, imageSpriteProvider) {
      this.spritePos = spritePos;
      this.imageSpriteProvider = imageSpriteProvider;
      const canvasContext = canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.containerWidth = containerWidth;
      this.placeStars();
    }
    /**
     * Update moving moon, changing phases.
     */
    update(activated) {
      if (activated && this.opacity === 0) {
        this.currentPhase++;
        if (this.currentPhase >= PHASES.length) {
          this.currentPhase = 0;
        }
      }
      if (activated && (this.opacity < 1 || this.opacity === 0)) {
        this.opacity += 0.035 /* FADE_SPEED */;
      } else if (this.opacity > 0) {
        this.opacity -= 0.035 /* FADE_SPEED */;
      }
      if (this.opacity > 0) {
        this.xPos = this.updateXpos(this.xPos, 0.25 /* MOON_SPEED */);
        if (this.drawStars) {
          for (let i = 0; i < 2 /* NUM_STARS */; i++) {
            const star = this.stars[i];
            assert(star);
            star.x = this.updateXpos(star.x, 0.3 /* STAR_SPEED */);
          }
        }
        this.draw();
      } else {
        this.opacity = 0;
        this.placeStars();
      }
      this.drawStars = true;
    }
    updateXpos(currentPos, speed) {
      if (currentPos < -20) {
        currentPos = this.containerWidth;
      } else {
        currentPos -= speed;
      }
      return currentPos;
    }
    draw() {
      let moonSourceWidth = this.currentPhase === 3 ? 20 /* WIDTH */ * 2 : 20 /* WIDTH */;
      let moonSourceHeight = 40 /* HEIGHT */;
      const currentPhaseSpritePosition = PHASES[this.currentPhase];
      assert(currentPhaseSpritePosition !== void 0);
      let moonSourceX = this.spritePos.x + currentPhaseSpritePosition;
      const moonOutputWidth = moonSourceWidth;
      let starSize = 9 /* STAR_SIZE */;
      let starSourceX = spriteDefinitionByType.original.ldpi.star.x;
      const runnerOrigImageSprite = this.imageSpriteProvider.getOrigImageSprite();
      assert(runnerOrigImageSprite);
      if (IS_HIDPI) {
        moonSourceWidth *= 2;
        moonSourceHeight *= 2;
        moonSourceX = this.spritePos.x + currentPhaseSpritePosition * 2;
        starSize *= 2;
        starSourceX = spriteDefinitionByType.original.hdpi.star.x;
      }
      this.canvasCtx.save();
      this.canvasCtx.globalAlpha = this.opacity;
      if (this.drawStars) {
        for (const star of this.stars) {
          this.canvasCtx.drawImage(
            runnerOrigImageSprite,
            starSourceX,
            star.sourceY,
            starSize,
            starSize,
            Math.round(star.x),
            star.y,
            9 /* STAR_SIZE */,
            9 /* STAR_SIZE */
          );
        }
      }
      this.canvasCtx.drawImage(
        runnerOrigImageSprite,
        moonSourceX,
        this.spritePos.y,
        moonSourceWidth,
        moonSourceHeight,
        Math.round(this.xPos),
        this.yPos,
        moonOutputWidth,
        40 /* HEIGHT */
      );
      this.canvasCtx.globalAlpha = 1;
      this.canvasCtx.restore();
    }
    // Do star placement.
    placeStars() {
      const segmentSize = Math.round(this.containerWidth / 2 /* NUM_STARS */);
      for (let i = 0; i < 2 /* NUM_STARS */; i++) {
        const starPosition = {
          x: getRandomNum(segmentSize * i, segmentSize * (i + 1)),
          y: getRandomNum(0, 70 /* STAR_MAX_Y */),
          sourceY: 0
        };
        if (IS_HIDPI) {
          starPosition.sourceY = spriteDefinitionByType.original.hdpi.star.y + 9 /* STAR_SIZE */ * 2 * i;
        } else {
          starPosition.sourceY = spriteDefinitionByType.original.ldpi.star.y + 9 /* STAR_SIZE */ * i;
        }
        this.stars[i] = starPosition;
      }
    }
    reset() {
      this.currentPhase = 0;
      this.opacity = 0;
      this.update(false);
    }
  };

  // dino_game/obstacle.ts
  var maxGapCoefficient = 1.5;
  var maxObstacleLength = 3;
  function setMaxGapCoefficient(coefficient) {
    maxGapCoefficient = coefficient;
  }
  function setMaxObstacleLength(length) {
    maxObstacleLength = length;
  }
  var Obstacle = class {
    collisionBoxes = [];
    followingObstacleCreated = false;
    gap = 0;
    jumpAlerted = false;
    remove = false;
    size;
    width = 0;
    xPos;
    yPos = 0;
    typeConfig;
    canvasCtx;
    spritePos;
    gapCoefficient;
    speedOffset = 0;
    altGameModeActive;
    imageSprite;
    // For animated obstacles.
    currentFrame = 0;
    timer = 0;
    resourceProvider;
    /**
     * Obstacle.
     */
    constructor(canvasCtx, type, spriteImgPos, dimensions, gapCoefficient, speed, xOffset = 0, resourceProvider, isAltGameMode = false) {
      this.canvasCtx = canvasCtx;
      this.spritePos = spriteImgPos;
      this.typeConfig = type;
      this.resourceProvider = resourceProvider;
      this.gapCoefficient = this.resourceProvider.hasSlowdown ? gapCoefficient * 2 : gapCoefficient;
      this.size = getRandomNum(1, maxObstacleLength);
      this.xPos = dimensions.width + xOffset;
      this.altGameModeActive = isAltGameMode;
      const imageSprite = this.typeConfig.type === "collectable" ? this.resourceProvider.getAltCommonImageSprite() : this.altGameModeActive ? this.resourceProvider.getRunnerAltGameImageSprite() : this.resourceProvider.getRunnerImageSprite();
      assert(imageSprite);
      this.imageSprite = imageSprite;
      this.init(speed);
    }
    /**
     * Initialise the DOM for the obstacle.
     */
    init(speed) {
      this.cloneCollisionBoxes();
      if (this.size > 1 && this.typeConfig.multipleSpeed > speed) {
        this.size = 1;
      }
      this.width = this.typeConfig.width * this.size;
      if (Array.isArray(this.typeConfig.yPos)) {
        assert(Array.isArray(this.typeConfig.yPosMobile));
        const yPosConfig = IS_MOBILE ? this.typeConfig.yPosMobile : this.typeConfig.yPos;
        const randomYPos = yPosConfig[getRandomNum(0, yPosConfig.length - 1)];
        assert(randomYPos);
        this.yPos = randomYPos;
      } else {
        this.yPos = this.typeConfig.yPos;
      }
      this.draw();
      if (this.size > 1) {
        assert(this.collisionBoxes.length >= 3);
        this.collisionBoxes[1].width = this.width - this.collisionBoxes[0].width - this.collisionBoxes[2].width;
        this.collisionBoxes[2].x = this.width - this.collisionBoxes[2].width;
      }
      if (this.typeConfig.speedOffset) {
        this.speedOffset = Math.random() > 0.5 ? this.typeConfig.speedOffset : -this.typeConfig.speedOffset;
      }
      this.gap = this.getGap(this.gapCoefficient, speed);
      if (this.resourceProvider.hasAudioCues) {
        this.gap *= 2;
      }
    }
    /**
     * Draw and crop based on size.
     */
    draw() {
      let sourceWidth = this.typeConfig.width;
      let sourceHeight = this.typeConfig.height;
      if (IS_HIDPI) {
        sourceWidth = sourceWidth * 2;
        sourceHeight = sourceHeight * 2;
      }
      let sourceX = sourceWidth * this.size * (0.5 * (this.size - 1)) + this.spritePos.x;
      if (this.currentFrame > 0) {
        sourceX += sourceWidth * this.currentFrame;
      }
      this.canvasCtx.drawImage(
        this.imageSprite,
        sourceX,
        this.spritePos.y,
        sourceWidth * this.size,
        sourceHeight,
        this.xPos,
        this.yPos,
        this.typeConfig.width * this.size,
        this.typeConfig.height
      );
    }
    /**
     * Obstacle frame update.
     */
    update(deltaTime, speed) {
      if (!this.remove) {
        if (this.typeConfig.speedOffset) {
          speed += this.speedOffset;
        }
        this.xPos -= Math.floor(speed * FPS / 1e3 * deltaTime);
        if (this.typeConfig.numFrames) {
          assert(this.typeConfig.frameRate);
          this.timer += deltaTime;
          if (this.timer >= this.typeConfig.frameRate) {
            this.currentFrame = this.currentFrame === this.typeConfig.numFrames - 1 ? 0 : this.currentFrame + 1;
            this.timer = 0;
          }
        }
        this.draw();
        if (!this.isVisible()) {
          this.remove = true;
        }
      }
    }
    /**
     * Calculate a random gap size.
     * - Minimum gap gets wider as speed increases
     */
    getGap(gapCoefficient, speed) {
      const minGap = Math.round(
        this.width * speed + this.typeConfig.minGap * gapCoefficient
      );
      const maxGap = Math.round(minGap * maxGapCoefficient);
      return getRandomNum(minGap, maxGap);
    }
    /**
     * Check if obstacle is visible.
     */
    isVisible() {
      return this.xPos + this.width > 0;
    }
    /**
     * Make a copy of the collision boxes, since these will change based on
     * obstacle type and size.
     */
    cloneCollisionBoxes() {
      const collisionBoxes2 = this.typeConfig.collisionBoxes;
      for (let i = collisionBoxes2.length - 1; i >= 0; i--) {
        this.collisionBoxes[i] = new CollisionBox(
          collisionBoxes2[i].x,
          collisionBoxes2[i].y,
          collisionBoxes2[i].width,
          collisionBoxes2[i].height
        );
      }
    }
  };

  // dino_game/horizon.ts
  var Horizon = class {
    obstacles = [];
    canvas;
    canvasCtx;
    config = horizonConfig;
    dimensions;
    gapCoefficient;
    resourceProvider;
    obstacleHistory = [];
    cloudFrequency;
    spritePos;
    nightMode;
    altGameModeActive = false;
    obstacleTypes = [];
    // Cloud
    clouds = [];
    cloudSpeed;
    // Background elements
    backgroundEls = [];
    lastEl = null;
    // Horizon
    horizonLines = [];
    constructor(canvas, spritePos, dimensions, gapCoefficient, resourceProvider) {
      this.canvas = canvas;
      const canvasContext = canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.dimensions = dimensions;
      this.gapCoefficient = gapCoefficient;
      this.resourceProvider = resourceProvider;
      this.cloudFrequency = this.config.CLOUD_FREQUENCY;
      this.spritePos = spritePos;
      this.cloudSpeed = this.config.BG_CLOUD_SPEED;
      this.obstacleTypes = spriteDefinitionByType.original.obstacles;
      this.addCloud();
      const runnerSpriteDefinition = this.resourceProvider.getSpriteDefinition();
      assert(runnerSpriteDefinition);
      for (let i = 0; i < runnerSpriteDefinition.lines.length; i++) {
        this.horizonLines.push(new HorizonLine(
          this.canvas,
          runnerSpriteDefinition.lines[i],
          this.resourceProvider
        ));
      }
      this.nightMode = new NightMode(
        this.canvas,
        this.spritePos.moon,
        this.dimensions.height,
        this.resourceProvider
      );
    }
    /**
     * Update obstacle definitions based on the speed of the game.
     */
    adjustObstacleSpeed() {
      for (let i = 0; i < this.obstacleTypes.length; i++) {
        if (this.resourceProvider.hasSlowdown) {
          this.obstacleTypes[i].multipleSpeed = this.obstacleTypes[i].multipleSpeed / 2;
          this.obstacleTypes[i].minGap *= 1.5;
          this.obstacleTypes[i].minSpeed = this.obstacleTypes[i].minSpeed / 2;
          const obstacleYpos = this.obstacleTypes[i].yPos;
          if (Array.isArray(obstacleYpos) && obstacleYpos.length > 1) {
            this.obstacleTypes[i].yPos = obstacleYpos[0];
          }
        }
      }
    }
    /**
     * Update sprites to correspond to change in sprite sheet.
     */
    enableAltGameMode(spritePos) {
      const runnerSpriteDefinition = this.resourceProvider.getSpriteDefinition();
      assert(runnerSpriteDefinition);
      this.clouds = [];
      this.backgroundEls = [];
      this.altGameModeActive = true;
      this.spritePos = spritePos;
      this.obstacleTypes = runnerSpriteDefinition.obstacles;
      this.adjustObstacleSpeed();
      setMaxGapCoefficient(runnerSpriteDefinition.maxGapCoefficient);
      setMaxObstacleLength(runnerSpriteDefinition.maxObstacleLength);
      setGlobalConfig(runnerSpriteDefinition.backgroundElConfig);
      this.horizonLines = [];
      for (let i = 0; i < runnerSpriteDefinition.lines.length; i++) {
        this.horizonLines.push(new HorizonLine(
          this.canvas,
          runnerSpriteDefinition.lines[i],
          this.resourceProvider
        ));
      }
      this.reset();
    }
    /**
     * @param updateObstacles Used as an override to prevent
     *     the obstacles from being updated / added. This happens in the
     *     ease in section.
     * @param showNightMode Night mode activated.
     */
    update(deltaTime, currentSpeed, updateObstacles, showNightMode) {
      const runnerSpriteDefinition = this.resourceProvider.getSpriteDefinition();
      assert(runnerSpriteDefinition);
      if (this.altGameModeActive) {
        this.updateBackgroundEls(deltaTime);
      }
      for (const line of this.horizonLines) {
        line.update(deltaTime, currentSpeed);
      }
      if (!this.altGameModeActive || runnerSpriteDefinition.hasClouds) {
        this.nightMode.update(showNightMode);
        this.updateClouds(deltaTime, currentSpeed);
      }
      if (updateObstacles) {
        this.updateObstacles(deltaTime, currentSpeed);
      }
    }
    /**
     * Update background element positions. Also handles creating new elements.
     */
    updateBackgroundEl(elSpeed, bgElArray, maxBgEl, bgElAddFunction, frequency) {
      const numElements = bgElArray.length;
      if (!numElements) {
        bgElAddFunction();
        return;
      }
      for (let i = numElements - 1; i >= 0; i--) {
        bgElArray[i].update(elSpeed);
      }
      const lastEl = bgElArray.at(-1);
      if (numElements < maxBgEl && this.dimensions.width - lastEl.xPos > lastEl.gap && frequency > Math.random()) {
        bgElAddFunction();
      }
    }
    /**
     * Update the cloud positions.
     */
    updateClouds(deltaTime, speed) {
      const elSpeed = this.cloudSpeed / 1e3 * deltaTime * speed;
      this.updateBackgroundEl(
        elSpeed,
        this.clouds,
        this.config.MAX_CLOUDS,
        this.addCloud.bind(this),
        this.cloudFrequency
      );
      this.clouds = this.clouds.filter((obj) => !obj.remove);
    }
    /**
     * Update the background element positions.
     */
    updateBackgroundEls(deltaTime) {
      this.updateBackgroundEl(
        deltaTime,
        this.backgroundEls,
        getGlobalConfig().maxBgEls,
        this.addBackgroundEl.bind(this),
        this.cloudFrequency
      );
      this.backgroundEls = this.backgroundEls.filter((obj) => !obj.remove);
    }
    /**
     * Update the obstacle positions.
     */
    updateObstacles(deltaTime, currentSpeed) {
      const updatedObstacles = this.obstacles.slice(0);
      for (const obstacle of this.obstacles) {
        obstacle.update(deltaTime, currentSpeed);
        if (obstacle.remove) {
          updatedObstacles.shift();
        }
      }
      this.obstacles = updatedObstacles;
      if (this.obstacles.length > 0) {
        const lastObstacle = this.obstacles.at(-1);
        if (lastObstacle && !lastObstacle.followingObstacleCreated && lastObstacle.isVisible() && lastObstacle.xPos + lastObstacle.width + lastObstacle.gap < this.dimensions.width) {
          this.addNewObstacle(currentSpeed);
          lastObstacle.followingObstacleCreated = true;
        }
      } else {
        this.addNewObstacle(currentSpeed);
      }
    }
    removeFirstObstacle() {
      this.obstacles.shift();
    }
    /**
     * Add a new obstacle.
     */
    addNewObstacle(currentSpeed) {
      const obstacleCount = this.obstacleTypes[this.obstacleTypes.length - 1].type !== "collectable" || (this.resourceProvider.isAltGameModeEnabled() && !this.altGameModeActive || this.altGameModeActive) ? this.obstacleTypes.length - 1 : this.obstacleTypes.length - 2;
      const obstacleTypeIndex = obstacleCount > 0 ? getRandomNum(0, obstacleCount) : 0;
      const obstacleType = this.obstacleTypes[obstacleTypeIndex];
      if (obstacleCount > 0 && this.duplicateObstacleCheck(obstacleType.type) || currentSpeed < obstacleType.minSpeed) {
        this.addNewObstacle(currentSpeed);
      } else {
        const obstacleSpritePos = this.spritePos[obstacleType.type];
        this.obstacles.push(new Obstacle(
          this.canvasCtx,
          obstacleType,
          obstacleSpritePos,
          this.dimensions,
          this.gapCoefficient,
          currentSpeed,
          obstacleType.width,
          this.resourceProvider,
          this.altGameModeActive
        ));
        this.obstacleHistory.unshift(obstacleType.type);
        if (this.obstacleHistory.length > 1) {
          const maxObstacleDuplicationValue = this.resourceProvider.getConfig().maxObstacleDuplication;
          assert(maxObstacleDuplicationValue);
          this.obstacleHistory.splice(maxObstacleDuplicationValue);
        }
      }
    }
    /**
     * Returns whether the previous two obstacles are the same as the next one.
     * Maximum duplication is set in config value MAX_OBSTACLE_DUPLICATION.
     */
    duplicateObstacleCheck(nextObstacleType) {
      let duplicateCount = 0;
      for (const obstacle of this.obstacleHistory) {
        duplicateCount = obstacle === nextObstacleType ? duplicateCount + 1 : 0;
      }
      const maxObstacleDuplicationValue = this.resourceProvider.getConfig().maxObstacleDuplication;
      assert(maxObstacleDuplicationValue);
      return duplicateCount >= maxObstacleDuplicationValue;
    }
    /**
     * Reset the horizon layer.
     * Remove existing obstacles and reposition the horizon line.
     */
    reset() {
      this.obstacles = [];
      for (let l = 0; l < this.horizonLines.length; l++) {
        this.horizonLines[l].reset();
      }
      this.nightMode.reset();
    }
    /**
     * Update the canvas width and scaling.
     */
    resize(width, height) {
      this.canvas.width = width;
      this.canvas.height = height;
    }
    /**
     * Add a new cloud to the horizon.
     */
    addCloud() {
      this.clouds.push(new Cloud(
        this.canvas,
        this.spritePos.cloud,
        this.dimensions.width,
        this.resourceProvider
      ));
    }
    /**
     * Add a random background element to the horizon.
     */
    addBackgroundEl() {
      const runnerSpriteDefinition = this.resourceProvider.getSpriteDefinition();
      assert(runnerSpriteDefinition);
      const backgroundElTypes = Object.keys(runnerSpriteDefinition.backgroundEl);
      if (backgroundElTypes.length > 0) {
        let index = getRandomNum(0, backgroundElTypes.length - 1);
        let type = backgroundElTypes[index];
        while (type === this.lastEl && backgroundElTypes.length > 1) {
          index = getRandomNum(0, backgroundElTypes.length - 1);
          type = backgroundElTypes[index];
        }
        this.lastEl = type;
        this.backgroundEls.push(new BackgroundEl(
          this.canvas,
          this.spritePos.backgroundEl,
          this.dimensions.width,
          type,
          this.resourceProvider
        ));
      }
    }
  };
  var horizonConfig = {
    BG_CLOUD_SPEED: 0.2,
    BUMPY_THRESHOLD: 0.3,
    CLOUD_FREQUENCY: 0.5,
    HORIZON_HEIGHT: 16,
    MAX_CLOUDS: 6
  };

  // dino_game/trex.ts
  var defaultTrexConfig = {
    dropVelocity: -5,
    flashOff: 175,
    flashOn: 100,
    height: 47,
    heightDuck: 25,
    introDuration: 1500,
    speedDropCoefficient: 3,
    spriteWidth: 262,
    startXPos: 50,
    width: 44,
    widthDuck: 59,
    invertJump: false
  };
  var slowJumpConfig = {
    gravity: 0.25,
    maxJumpHeight: 50,
    minJumpHeight: 45,
    initialJumpVelocity: -20
  };
  var normalJumpConfig = {
    gravity: 0.6,
    maxJumpHeight: 30,
    minJumpHeight: 30,
    initialJumpVelocity: -10
  };
  var collisionBoxes = {
    ducking: [new CollisionBox(1, 18, 55, 25)],
    running: [
      new CollisionBox(22, 0, 17, 16),
      new CollisionBox(1, 18, 30, 9),
      new CollisionBox(10, 35, 14, 8),
      new CollisionBox(1, 24, 29, 5),
      new CollisionBox(5, 30, 21, 4),
      new CollisionBox(9, 34, 15, 4)
    ]
  };
  var BLINK_TIMING = 7e3;
  var animFrames = {
    [4 /* WAITING */]: {
      frames: [44, 0],
      msPerFrame: 1e3 / 3
    },
    [3 /* RUNNING */]: {
      frames: [88, 132],
      msPerFrame: 1e3 / 12
    },
    [0 /* CRASHED */]: {
      frames: [220],
      msPerFrame: 1e3 / 60
    },
    [2 /* JUMPING */]: {
      frames: [0],
      msPerFrame: 1e3 / 60
    },
    [1 /* DUCKING */]: {
      frames: [264, 323],
      msPerFrame: 1e3 / 8
    }
  };
  var Trex = class {
    config;
    playingIntro = false;
    xPos = 0;
    yPos = 0;
    jumpCount = 0;
    ducking = false;
    blinkCount = 0;
    jumping = false;
    speedDrop = false;
    canvasCtx;
    spritePos;
    xInitialPos = 0;
    // Position when on the ground.
    groundYPos = 0;
    currentFrame = 0;
    currentAnimFrames = [];
    blinkDelay = 0;
    animStartTime = 0;
    timer = 0;
    msPerFrame = 1e3 / FPS;
    // Current status.
    status = 4 /* WAITING */;
    jumpVelocity = 0;
    reachedMinHeight = false;
    altGameModeEnabled = false;
    flashing = false;
    minJumpHeight;
    resourceProvider;
    /**
     * T-rex game character.
     */
    constructor(canvas, spritePos, resourceProvider) {
      const canvasContext = canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.spritePos = spritePos;
      this.resourceProvider = resourceProvider;
      this.config = Object.assign(defaultTrexConfig, normalJumpConfig);
      const runnerDefaultDimensions = DEFAULT_DIMENSIONS;
      const runnerBottomPadding = this.resourceProvider.getConfig().bottomPad;
      assert(runnerDefaultDimensions);
      assert(runnerBottomPadding);
      this.groundYPos = runnerDefaultDimensions.height - this.config.height - runnerBottomPadding;
      this.yPos = this.groundYPos;
      this.minJumpHeight = this.groundYPos - this.config.minJumpHeight;
      this.draw(0, 0);
      this.update(0, 4 /* WAITING */);
    }
    /**
     * Assign the appropriate jump parameters based on the game speed.
     */
    enableSlowConfig() {
      const jumpConfig = this.resourceProvider.hasSlowdown ? slowJumpConfig : normalJumpConfig;
      this.config = Object.assign(defaultTrexConfig, jumpConfig);
      this.adjustAltGameConfigForSlowSpeed();
    }
    /**
     * Enables the alternative game. Redefines the dino config.
     * @param spritePos New positioning within image sprite.
     */
    enableAltGameMode(spritePos) {
      this.altGameModeEnabled = true;
      this.spritePos = spritePos;
      const spriteDefinition = this.resourceProvider.getSpriteDefinition();
      assert(spriteDefinition);
      const tRexSpriteDefinition = spriteDefinition.tRex;
      assert(tRexSpriteDefinition.running1);
      const runnerDefaultDimensions = DEFAULT_DIMENSIONS;
      animFrames[3 /* RUNNING */].frames = [tRexSpriteDefinition.running1.x, tRexSpriteDefinition.running2.x];
      animFrames[0 /* CRASHED */].frames = [tRexSpriteDefinition.crashed.x];
      if (typeof tRexSpriteDefinition.jumping.x === "object") {
        animFrames[2 /* JUMPING */].frames = tRexSpriteDefinition.jumping.x;
      } else {
        animFrames[2 /* JUMPING */].frames = [tRexSpriteDefinition.jumping.x];
      }
      animFrames[1 /* DUCKING */].frames = [tRexSpriteDefinition.ducking1.x, tRexSpriteDefinition.ducking2.x];
      this.config.gravity = tRexSpriteDefinition.gravity || this.config.gravity;
      this.config.height = tRexSpriteDefinition.running1.h, this.config.initialJumpVelocity = tRexSpriteDefinition.initialJumpVelocity;
      this.config.maxJumpHeight = tRexSpriteDefinition.maxJumpHeight;
      this.config.minJumpHeight = tRexSpriteDefinition.minJumpHeight;
      this.config.width = tRexSpriteDefinition.running1.w;
      this.config.widthCrashed = tRexSpriteDefinition.crashed.w;
      this.config.widthJump = tRexSpriteDefinition.jumping.w;
      this.config.invertJump = tRexSpriteDefinition.invertJump;
      this.adjustAltGameConfigForSlowSpeed(tRexSpriteDefinition.gravity);
      this.groundYPos = runnerDefaultDimensions.height - this.config.height - spriteDefinition.bottomPad;
      this.yPos = this.groundYPos;
      this.reset();
    }
    /**
     * Slow speeds adjustments for the alt game modes.
     */
    adjustAltGameConfigForSlowSpeed(gravityValue) {
      if (this.resourceProvider.hasSlowdown) {
        if (gravityValue) {
          this.config.gravity = gravityValue / 1.5;
        }
        this.config.minJumpHeight *= 1.5;
        this.config.maxJumpHeight *= 1.5;
        this.config.initialJumpVelocity *= 1.5;
      }
    }
    /**
     * Setter whether dino is flashing.
     */
    setFlashing(status) {
      this.flashing = status;
    }
    /**
     * Setter for the jump velocity.
     * The appropriate drop velocity is also set.
     */
    setJumpVelocity(setting) {
      this.config.initialJumpVelocity = -setting;
      this.config.dropVelocity = -setting / 2;
    }
    /**
     * Set the animation status.
     */
    update(deltaTime, status) {
      this.timer += deltaTime;
      if (status !== void 0) {
        this.status = status;
        this.currentFrame = 0;
        this.msPerFrame = animFrames[status].msPerFrame;
        this.currentAnimFrames = animFrames[status].frames;
        if (status === 4 /* WAITING */) {
          this.animStartTime = getTimeStamp();
          this.setBlinkDelay();
        }
      }
      if (this.playingIntro && this.xPos < this.config.startXPos) {
        this.xPos += Math.round(
          this.config.startXPos / this.config.introDuration * deltaTime
        );
        this.xInitialPos = this.xPos;
      }
      if (this.status === 4 /* WAITING */) {
        this.blink(getTimeStamp());
      } else {
        this.draw(this.currentAnimFrames[this.currentFrame], 0);
      }
      if (!this.flashing && this.timer >= this.msPerFrame) {
        this.currentFrame = this.currentFrame === this.currentAnimFrames.length - 1 ? 0 : this.currentFrame + 1;
        this.timer = 0;
      }
      if (this.speedDrop && this.yPos === this.groundYPos) {
        this.speedDrop = false;
        this.setDuck(true);
      }
    }
    /**
     * Draw the t-rex to a particular position.
     */
    draw(x, y) {
      let sourceX = x;
      let sourceY = y;
      let sourceWidth = this.ducking && this.status !== 0 /* CRASHED */ ? this.config.widthDuck : this.config.width;
      let sourceHeight = this.config.height;
      const outputHeight = sourceHeight;
      if (this.altGameModeEnabled) {
        assert(this.config.widthCrashed);
      }
      const outputWidth = this.altGameModeEnabled && this.status === 0 /* CRASHED */ ? this.config.widthCrashed : this.config.width;
      const runnerImageSprite = this.resourceProvider.getRunnerImageSprite();
      assert(runnerImageSprite);
      if (this.altGameModeEnabled) {
        if (this.jumping && this.status !== 0 /* CRASHED */) {
          assert(this.config.widthJump);
          sourceWidth = this.config.widthJump;
        } else if (this.status === 0 /* CRASHED */) {
          assert(this.config.widthCrashed);
          sourceWidth = this.config.widthCrashed;
        }
      }
      if (IS_HIDPI) {
        sourceX *= 2;
        sourceY *= 2;
        sourceWidth *= 2;
        sourceHeight *= 2;
      }
      sourceX += this.spritePos.x;
      sourceY += this.spritePos.y;
      if (this.flashing) {
        if (this.timer < this.config.flashOn) {
          this.canvasCtx.globalAlpha = 0.5;
        } else if (this.timer > this.config.flashOff) {
          this.timer = 0;
        }
      }
      if (this.ducking && this.status !== 0 /* CRASHED */) {
        this.canvasCtx.drawImage(
          runnerImageSprite,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          this.xPos,
          this.yPos,
          this.config.widthDuck,
          outputHeight
        );
      } else if (this.altGameModeEnabled && this.jumping && this.status !== 0 /* CRASHED */) {
        assert(this.config.widthJump);
        const spriteDefinition = this.resourceProvider.getSpriteDefinition();
        assert(spriteDefinition);
        assert(spriteDefinition.tRex);
        const jumpOffset = spriteDefinition.tRex.jumping.xOffset * (IS_HIDPI ? 2 : 1);
        this.canvasCtx.drawImage(
          runnerImageSprite,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          this.xPos - jumpOffset,
          this.yPos,
          this.config.widthJump,
          outputHeight
        );
      } else {
        if (this.ducking && this.status === 0 /* CRASHED */) {
          this.xPos++;
        }
        this.canvasCtx.drawImage(
          runnerImageSprite,
          sourceX,
          sourceY,
          sourceWidth,
          sourceHeight,
          this.xPos,
          this.yPos,
          outputWidth,
          outputHeight
        );
      }
      this.canvasCtx.globalAlpha = 1;
    }
    /**
     * Sets a random time for the blink to happen.
     */
    setBlinkDelay() {
      this.blinkDelay = Math.ceil(Math.random() * BLINK_TIMING);
    }
    /**
     * Make t-rex blink at random intervals.
     * @param time Current time in milliseconds.
     */
    blink(time) {
      const deltaTime = time - this.animStartTime;
      if (deltaTime >= this.blinkDelay) {
        this.draw(this.currentAnimFrames[this.currentFrame], 0);
        if (this.currentFrame === 1) {
          this.setBlinkDelay();
          this.animStartTime = time;
          this.blinkCount++;
        }
      }
    }
    /**
     * Initialise a jump.
     */
    startJump(speed) {
      if (!this.jumping) {
        this.update(0, 2 /* JUMPING */);
        this.jumpVelocity = this.config.initialJumpVelocity - speed / 10;
        this.jumping = true;
        this.reachedMinHeight = false;
        this.speedDrop = false;
        if (this.config.invertJump) {
          this.minJumpHeight = this.groundYPos + this.config.minJumpHeight;
        }
      }
    }
    /**
     * Jump is complete, falling down.
     */
    endJump() {
      if (this.reachedMinHeight && this.jumpVelocity < this.config.dropVelocity) {
        this.jumpVelocity = this.config.dropVelocity;
      }
    }
    /**
     * Update frame for a jump.
     */
    updateJump(deltaTime) {
      const msPerFrame = animFrames[this.status].msPerFrame;
      const framesElapsed = deltaTime / msPerFrame;
      if (this.speedDrop) {
        this.yPos += Math.round(
          this.jumpVelocity * this.config.speedDropCoefficient * framesElapsed
        );
      } else if (this.config.invertJump) {
        this.yPos -= Math.round(this.jumpVelocity * framesElapsed);
      } else {
        this.yPos += Math.round(this.jumpVelocity * framesElapsed);
      }
      this.jumpVelocity += this.config.gravity * framesElapsed;
      if (this.config.invertJump && this.yPos > this.minJumpHeight || !this.config.invertJump && this.yPos < this.minJumpHeight || this.speedDrop) {
        this.reachedMinHeight = true;
      }
      if (this.config.invertJump && this.yPos > -this.config.maxJumpHeight || !this.config.invertJump && this.yPos < this.config.maxJumpHeight || this.speedDrop) {
        this.endJump();
      }
      if (this.config.invertJump && this.yPos < this.groundYPos || !this.config.invertJump && this.yPos > this.groundYPos) {
        this.reset();
        this.jumpCount++;
        if (this.resourceProvider.hasAudioCues) {
          const generatedSoundFx = this.resourceProvider.getGeneratedSoundFx();
          assert(generatedSoundFx);
          generatedSoundFx.loopFootSteps();
        }
      }
    }
    /**
     * Set the speed drop. Immediately cancels the current jump.
     */
    setSpeedDrop() {
      this.speedDrop = true;
      this.jumpVelocity = 1;
    }
    setDuck(isDucking) {
      if (isDucking && this.status !== 1 /* DUCKING */) {
        this.update(0, 1 /* DUCKING */);
        this.ducking = true;
      } else if (this.status === 1 /* DUCKING */) {
        this.update(0, 3 /* RUNNING */);
        this.ducking = false;
      }
    }
    /**
     * Reset the t-rex to running at start of game.
     */
    reset() {
      this.xPos = this.xInitialPos;
      this.yPos = this.groundYPos;
      this.jumpVelocity = 0;
      this.jumping = false;
      this.ducking = false;
      this.update(0, 3 /* RUNNING */);
      this.speedDrop = false;
      this.jumpCount = 0;
    }
    getCollisionBoxes() {
      return this.ducking ? collisionBoxes.ducking : collisionBoxes.running;
    }
  };

  // dino_game/offline.ts
  var defaultBaseConfig = {
    audiocueProximityThreshold: 190,
    audiocueProximityThresholdMobileA11y: 250,
    bgCloudSpeed: 0.2,
    bottomPad: 10,
    // Scroll Y threshold at which the game can be activated.
    canvasInViewOffset: -10,
    clearTime: 3e3,
    cloudFrequency: 0.5,
    fadeDuration: 1,
    flashDuration: 1e3,
    gameoverClearTime: 1200,
    initialJumpVelocity: 12,
    invertFadeDuration: 12e3,
    maxBlinkCount: 3,
    maxClouds: 6,
    maxObstacleLength: 3,
    maxObstacleDuplication: 2,
    resourceTemplateId: "audio-resources",
    speed: 6,
    speedDropCoefficient: 3,
    arcadeModeInitialTopPosition: 35,
    arcadeModeTopPositionPercent: 0.1
  };
  var normalModeConfig = {
    acceleration: 1e-3,
    audiocueProximityThreshold: 190,
    audiocueProximityThresholdMobileA11y: 250,
    gapCoefficient: 0.6,
    invertDistance: 700,
    maxSpeed: 13,
    mobileSpeedCoefficient: 1.2,
    speed: 6
  };
  var slowModeConfig = {
    acceleration: 5e-4,
    audiocueProximityThreshold: 170,
    audiocueProximityThresholdMobileA11y: 220,
    gapCoefficient: 0.3,
    invertDistance: 350,
    maxSpeed: 9,
    mobileSpeedCoefficient: 1.5,
    speed: 4.2
  };
  var RunnerSounds = /* @__PURE__ */ ((RunnerSounds2) => {
    RunnerSounds2["BUTTON_PRESS"] = "offline-sound-press";
    RunnerSounds2["HIT"] = "offline-sound-hit";
    RunnerSounds2["SCORE"] = "offline-sound-reached";
    return RunnerSounds2;
  })(RunnerSounds || {});
  var runnerKeycodes = {
    jump: [38, 32],
    // Up, spacebar
    duck: [40],
    // Down
    restart: [13]
    // Enter
  };
  var runnerInstance = null;
  var ARCADE_MODE_URL = "chrome://dino/";
  var RESOURCE_POSTFIX = "offline-resources-";
  var Runner = class _Runner {
    outerContainerEl;
    containerEl = null;
    // A div to intercept touch events. Only set while (playing && useTouch).
    touchController = null;
    canvas = null;
    canvasCtx = null;
    a11yStatusEl = null;
    slowSpeedCheckboxLabel = null;
    slowSpeedCheckbox = null;
    slowSpeedToggleEl = null;
    origImageSprite = null;
    altCommonImageSprite = null;
    altGameImageSprite = null;
    imageSprite = null;
    config;
    // Logical dimensions of the container.
    dimensions = DEFAULT_DIMENSIONS;
    gameType = null;
    spriteDefinition = spriteDefinitionByType.original;
    spriteDef = null;
    // Alt game mode state.
    altGameModeActive = false;
    altGameModeFlashTimer = null;
    altGameAssetsFailedToLoad = false;
    fadeInTimer = 0;
    // UI components.
    tRex = null;
    distanceMeter = null;
    gameOverPanel = null;
    horizon = null;
    msPerFrame = 1e3 / FPS;
    time = 0;
    distanceRan = 0;
    runningTime = 0;
    currentSpeed;
    resizeTimerId;
    raqId = 0;
    playCount = 0;
    // Whether the easter egg has been disabled. CrOS enterprise enrolled devices.
    isDisabled = loadTimeData.valueExists("disabledEasterEgg");
    // Whether the easter egg has been activated.
    activated = false;
    // Whether the game is currently in play state.
    playing = false;
    playingIntro = false;
    crashed = false;
    paused = false;
    inverted = false;
    isDarkMode = false;
    updatePending = false;
    hasSlowdownInternal = false;
    hasAudioCuesInternal = false;
    highestScore = 0;
    syncHighestScore = false;
    invertTimer = 0;
    invertTrigger = false;
    soundFx = {};
    audioContext = null;
    generatedSoundFx = null;
    // Gamepad state.
    pollingGamepads = false;
    gamepadIndex;
    previousGamepad = null;
    // Initialize the singleton instance of Runner. Should only be called once.
    static initializeInstance(outerContainerId, config) {
      assert(runnerInstance === null);
      runnerInstance = new _Runner(outerContainerId, config);
      if (!runnerInstance.isDisabled) {
        runnerInstance.loadImages();
      }
      return runnerInstance;
    }
    static getInstance() {
      assert(runnerInstance);
      return runnerInstance;
    }
    constructor(outerContainerId, configParam) {
      const outerContainerElement = document.querySelector(outerContainerId);
      assert(outerContainerElement);
      this.outerContainerEl = outerContainerElement;
      this.config = configParam || Object.assign({}, defaultBaseConfig, normalModeConfig);
      this.currentSpeed = this.config.speed;
      if (this.isDisabled) {
        this.setupDisabledRunner();
        return;
      }
      if (this.isAltGameModeEnabled()) {
        this.initAltGameType();
      }
      window.initializeEasterEggHighScore = this.initializeHighScore.bind(this);
    }
    // GameStateProvider implementation.
    get hasSlowdown() {
      return this.hasSlowdownInternal;
    }
    // GameStateProvider implementation.
    get hasAudioCues() {
      return this.hasAudioCuesInternal;
    }
    /**
     * Whether an alternative game mode is enabled, returns true if the load time
     * data specifies it and its assets loaded successfully. Returns false
     * otherwise.
     * GameStateProvider implementation.
     */
    isAltGameModeEnabled() {
      if (this.altGameAssetsFailedToLoad) {
        return false;
      }
      return loadTimeData.valueExists("enableAltGameMode");
    }
    // GeneratedSoundFxProvider implementation.
    getGeneratedSoundFx() {
      assert(this.generatedSoundFx);
      return this.generatedSoundFx;
    }
    // ImageSpriteProvider implementation.
    getSpriteDefinition() {
      return this.spriteDefinition;
    }
    // ImageSpriteProvider implementation.
    getOrigImageSprite() {
      assert(this.origImageSprite);
      return this.origImageSprite;
    }
    // ImageSpriteProvider implementation.
    getRunnerImageSprite() {
      assert(this.imageSprite);
      return this.imageSprite;
    }
    // ImageSpriteProvider implementation.
    getRunnerAltGameImageSprite() {
      return this.altGameImageSprite;
    }
    // ImageSpriteProvider implementation.
    getAltCommonImageSprite() {
      return this.altCommonImageSprite;
    }
    // ConfigProvider implementation.
    getConfig() {
      return this.config;
    }
    /**
     * Initialize alternative game type.
     */
    initAltGameType() {
      assert(loadTimeData.valueExists("altGameType"));
      if (GAME_TYPE.length > 0) {
        const parsedValue = Number.parseInt(loadTimeData.getValue("altGameType"), 10);
        const type = GAME_TYPE[parsedValue - 1];
        this.gameType = type || null;
      }
    }
    /**
     * For disabled instances, set up a snackbar with the disabled message.
     */
    setupDisabledRunner() {
      this.containerEl = document.createElement("div");
      this.containerEl.className = "snackbar" /* SNACKBAR */;
      this.containerEl.textContent = loadTimeData.getValue("disabledEasterEgg");
      this.outerContainerEl.appendChild(this.containerEl);
      document.addEventListener("keydown" /* KEYDOWN */, (e) => {
        if (runnerKeycodes.jump.includes(e.keyCode)) {
          assert(this.containerEl);
          this.containerEl.classList.add("snackbar-show" /* SNACKBAR_SHOW */);
          const iconElement = document.querySelector(".icon");
          assert(iconElement);
          iconElement.classList.add("icon-disabled" /* ICON_DISABLED */);
        }
      });
    }
    /**
     * Sets individual settings for debugging.
     */
    updateConfigSetting(setting, value) {
      this.config[setting] = value;
    }
    /**
     * Sets individual settings for debugging.
     */
    updateTrexConfigSetting(setting, value) {
      assert(this.tRex);
      switch (setting) {
        case "gravity":
        case "minJumpHeight":
        case "speedDropCoefficient":
          this.tRex.config[setting] = value;
          break;
        case "initialJumpVelocity":
          this.tRex.setJumpVelocity(value);
          break;
        case "speed":
          this.setSpeed(value);
          break;
        default:
          break;
      }
    }
    /**
     * Creates an on page image element from the base 64 encoded string source.
     * @param resourceName Name in data object,
     * @return The created element.
     */
    createImageElement(resourceName) {
      const imgSrc = loadTimeData.valueExists(resourceName) ? loadTimeData.getString(resourceName) : null;
      if (imgSrc) {
        const el = document.createElement("img");
        el.id = resourceName;
        el.src = imgSrc;
        const resourcesElement = document.getElementById("offline-resources");
        assert(resourcesElement);
        resourcesElement.appendChild(el);
        return el;
      }
      return null;
    }
    /**
     * Cache the appropriate image sprite from the page and get the sprite sheet
     * definition.
     */
    loadImages() {
      let scale = "1x";
      this.spriteDef = this.getSpriteDefinition().ldpi;
      if (IS_HIDPI) {
        scale = "2x";
        this.spriteDef = this.getSpriteDefinition().hdpi;
      }
      const imageSpriteElement = document.querySelector(
        `#${RESOURCE_POSTFIX + scale}`
      );
      assert(imageSpriteElement);
      this.imageSprite = imageSpriteElement;
      if (this.gameType) {
        this.altGameImageSprite = this.createImageElement("altGameSpecificImage" + scale);
        this.altCommonImageSprite = this.createImageElement("altGameCommonImage" + scale);
      }
      this.origImageSprite = this.getRunnerImageSprite();
      if (!this.getRunnerAltGameImageSprite() === null || this.getAltCommonImageSprite() === null) {
        this.altGameAssetsFailedToLoad = true;
        this.altGameModeActive = false;
      }
      if (this.getRunnerImageSprite().complete) {
        this.init();
      } else {
        this.getRunnerImageSprite().addEventListener(
          "load" /* LOAD */,
          this.init.bind(this)
        );
      }
    }
    /**
     * Load and decode base 64 encoded sounds.
     */
    loadSounds() {
      if (IS_IOS) {
        return;
      }
      this.audioContext = new AudioContext();
      const resourceTemplateElement = document.querySelector(
        `#${this.config.resourceTemplateId}`
      );
      assert(resourceTemplateElement);
      const resourceTemplate = resourceTemplateElement.content;
      for (const sound in RunnerSounds) {
        const audioElement = resourceTemplate.querySelector(
          `#${RunnerSounds[sound]}`
        );
        assert(audioElement);
        let soundSrc = audioElement.src;
        soundSrc = soundSrc.substr(soundSrc.indexOf(",") + 1);
        const buffer = decodeBase64ToArrayBuffer(soundSrc);
        this.audioContext.decodeAudioData(buffer, (audioBuffer) => {
          this.soundFx = {
            ...this.soundFx,
            [sound]: audioBuffer
          };
        });
      }
    }
    /**
     * Sets the game speed. Adjust the speed accordingly if on a smaller screen.
     */
    setSpeed(newSpeed) {
      const speed = newSpeed || this.currentSpeed;
      if (this.dimensions.width < DEFAULT_DIMENSIONS.width) {
        const mobileSpeed = this.hasSlowdown ? speed : speed * this.dimensions.width / DEFAULT_DIMENSIONS.width * this.config.mobileSpeedCoefficient;
        this.currentSpeed = mobileSpeed > speed ? speed : mobileSpeed;
      } else if (newSpeed) {
        this.currentSpeed = newSpeed;
      }
    }
    /**
     * Game initialiser.
     */
    init() {
      assert(this.spriteDef);
      const iconElement = document.querySelector(".icon-offline");
      assert(iconElement);
      iconElement.style.visibility = "hidden";
      if (this.isArcadeMode()) {
        document.title = document.title + " - " + getA11yString("dinoGameA11yAriaLabel" /* ARIA_LABEL */);
      }
      this.adjustDimensions();
      this.setSpeed();
      const ariaLabel = getA11yString("dinoGameA11yAriaLabel" /* ARIA_LABEL */);
      this.containerEl = document.createElement("div");
      this.containerEl.setAttribute("role", IS_MOBILE ? "button" : "application");
      this.containerEl.setAttribute("tabindex", "0");
      this.containerEl.setAttribute(
        "title",
        getA11yString("dinoGameA11yDescription" /* DESCRIPTION */)
      );
      this.containerEl.setAttribute("aria-label", ariaLabel);
      this.containerEl.className = "runner-container" /* CONTAINER */;
      this.canvas = createCanvas(
        this.containerEl,
        this.dimensions.width,
        this.dimensions.height
      );
      this.a11yStatusEl = document.createElement("span");
      this.a11yStatusEl.className = "offline-runner-live-region";
      this.a11yStatusEl.setAttribute("aria-live", "assertive");
      this.a11yStatusEl.textContent = "";
      this.slowSpeedCheckboxLabel = document.createElement("label");
      this.slowSpeedCheckboxLabel.className = "slow-speed-option hidden";
      this.slowSpeedCheckboxLabel.textContent = getA11yString("dinoGameA11ySpeedToggle" /* SPEED_LABEL */);
      this.slowSpeedCheckbox = document.createElement("input");
      this.slowSpeedCheckbox.setAttribute("type", "checkbox");
      this.slowSpeedCheckbox.setAttribute(
        "title",
        getA11yString("dinoGameA11ySpeedToggle" /* SPEED_LABEL */)
      );
      this.slowSpeedCheckbox.setAttribute("tabindex", "0");
      this.slowSpeedCheckbox.setAttribute("checked", "checked");
      this.slowSpeedToggleEl = document.createElement("span");
      this.slowSpeedToggleEl.className = "slow-speed-toggle";
      this.slowSpeedCheckboxLabel.appendChild(this.slowSpeedCheckbox);
      this.slowSpeedCheckboxLabel.appendChild(this.slowSpeedToggleEl);
      if (IS_IOS) {
        this.outerContainerEl.appendChild(this.a11yStatusEl);
      } else {
        this.containerEl.appendChild(this.a11yStatusEl);
      }
      const canvasContext = this.canvas.getContext("2d");
      assert(canvasContext);
      this.canvasCtx = canvasContext;
      this.canvasCtx.fillStyle = "#f7f7f7";
      this.canvasCtx.fill();
      updateCanvasScaling(this.canvas);
      this.horizon = new Horizon(
        this.canvas,
        this.spriteDef,
        this.dimensions,
        this.config.gapCoefficient,
        /* resourceProvider= */
        this
      );
      this.distanceMeter = new DistanceMeter(
        this.canvas,
        this.spriteDef.textSprite,
        this.dimensions.width,
        /* imageSpriteProvider= */
        this
      );
      this.tRex = new Trex(
        this.canvas,
        this.spriteDef.tRex,
        /* resourceProvider= */
        this
      );
      this.outerContainerEl.appendChild(this.containerEl);
      this.outerContainerEl.appendChild(this.slowSpeedCheckboxLabel);
      this.startListening();
      this.update();
      window.addEventListener(
        "resize" /* RESIZE */,
        this.debounceResize.bind(this)
      );
      const darkModeMediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
      this.isDarkMode = darkModeMediaQuery && darkModeMediaQuery.matches;
      darkModeMediaQuery.addListener((e) => {
        this.isDarkMode = e.matches;
      });
    }
    /**
     * Create the touch controller. A div that covers whole screen.
     */
    createTouchController() {
      this.touchController = document.createElement("div");
      this.touchController.className = "controller" /* TOUCH_CONTROLLER */;
      this.touchController.addEventListener("touchstart" /* TOUCHSTART */, this);
      this.touchController.addEventListener("touchend" /* TOUCHEND */, this);
      this.outerContainerEl.appendChild(this.touchController);
    }
    /**
     * Debounce the resize event.
     */
    debounceResize() {
      if (this.resizeTimerId === void 0) {
        this.resizeTimerId = setInterval(this.adjustDimensions.bind(this), 250);
      }
    }
    /**
     * Adjust game space dimensions on resize.
     */
    adjustDimensions() {
      clearInterval(this.resizeTimerId);
      this.resizeTimerId = void 0;
      const boxStyles = window.getComputedStyle(this.outerContainerEl);
      const padding = Number(
        boxStyles.paddingLeft.substr(0, boxStyles.paddingLeft.length - 2)
      );
      this.dimensions.width = this.outerContainerEl.offsetWidth - padding * 2;
      if (this.isArcadeMode()) {
        this.dimensions.width = Math.min(DEFAULT_DIMENSIONS.width, this.dimensions.width);
        if (this.activated) {
          this.setArcadeModeContainerScale();
        }
      }
      if (this.canvas) {
        assert(this.distanceMeter);
        assert(this.horizon);
        assert(this.tRex);
        assert(this.containerEl);
        this.canvas.width = this.dimensions.width;
        this.canvas.height = this.dimensions.height;
        updateCanvasScaling(this.canvas);
        this.distanceMeter.calcXpos(this.dimensions.width);
        this.clearCanvas();
        this.horizon.update(
          0,
          0,
          true,
          /*showNightMode = */
          false
        );
        this.tRex.update(0);
        if (this.playing || this.crashed || this.paused) {
          this.containerEl.style.width = this.dimensions.width + "px";
          this.containerEl.style.height = this.dimensions.height + "px";
          this.distanceMeter.update(0, Math.ceil(this.distanceRan));
          this.stop();
        } else {
          this.tRex.draw(0, 0);
        }
        if (this.crashed && this.gameOverPanel) {
          this.gameOverPanel.updateDimensions(this.dimensions.width);
          this.gameOverPanel.draw(this.altGameModeActive, this.tRex);
        }
      }
    }
    /**
     * Play the game intro.
     * Canvas container width expands out to the full width.
     */
    playIntro() {
      if (!this.activated && !this.crashed) {
        assert(this.tRex);
        assert(this.containerEl);
        this.playingIntro = true;
        this.tRex.playingIntro = true;
        const keyframes = "@-webkit-keyframes intro { from { width:" + this.tRex.config.width + "px }to { width: " + this.dimensions.width + "px }}";
        const styleSheet = document.styleSheets[0];
        assert(styleSheet);
        styleSheet.insertRule(keyframes, 0);
        this.containerEl.addEventListener(
          "webkitAnimationEnd" /* ANIM_END */,
          this.startGame.bind(this)
        );
        this.containerEl.style.webkitAnimation = "intro .4s ease-out 1 both";
        this.containerEl.style.width = this.dimensions.width + "px";
        this.setPlayStatus(true);
        this.activated = true;
      } else if (this.crashed) {
        this.restart();
      }
    }
    /**
     * Update the game status to started.
     */
    startGame() {
      assert(this.containerEl);
      assert(this.tRex);
      if (this.isArcadeMode()) {
        this.setArcadeMode();
      }
      this.toggleSpeed();
      this.runningTime = 0;
      this.playingIntro = false;
      this.tRex.playingIntro = false;
      this.containerEl.style.webkitAnimation = "";
      this.playCount++;
      if (this.hasAudioCuesInternal) {
        this.getGeneratedSoundFx().background();
        this.containerEl.setAttribute("title", getA11yString("dinoGameA11yJump" /* JUMP */));
      }
      document.addEventListener(
        "visibilitychange" /* VISIBILITY */,
        this.onVisibilityChange.bind(this)
      );
      window.addEventListener(
        "blur" /* BLUR */,
        this.onVisibilityChange.bind(this)
      );
      window.addEventListener(
        "focus" /* FOCUS */,
        this.onVisibilityChange.bind(this)
      );
    }
    clearCanvas() {
      assert(this.canvasCtx);
      this.canvasCtx.clearRect(
        0,
        0,
        this.dimensions.width,
        this.dimensions.height
      );
    }
    /**
     * Checks whether the canvas area is in the viewport of the browser
     * through the current scroll position.
     */
    isCanvasInView() {
      assert(this.containerEl);
      return this.containerEl.getBoundingClientRect().top > this.config.canvasInViewOffset;
    }
    /**
     * Enable the alt game mode. Switching out the sprites.
     */
    enableAltGameMode() {
      this.imageSprite = this.getRunnerAltGameImageSprite();
      assert(this.gameType);
      assert(this.tRex);
      assert(this.horizon);
      this.spriteDefinition = spriteDefinitionByType[this.gameType];
      if (IS_HIDPI) {
        this.spriteDef = this.getSpriteDefinition().hdpi;
      } else {
        this.spriteDef = this.getSpriteDefinition().ldpi;
      }
      this.altGameModeActive = true;
      this.tRex.enableAltGameMode(this.spriteDef.tRex);
      this.horizon.enableAltGameMode(this.spriteDef);
      if (this.hasAudioCuesInternal) {
        this.getGeneratedSoundFx()?.background();
      }
    }
    /**
     * Update the game frame and schedules the next one.
     */
    update() {
      assert(this.tRex);
      this.updatePending = false;
      const now = getTimeStamp();
      let deltaTime = now - (this.time || now);
      if (this.altGameModeFlashTimer !== null) {
        if (this.altGameModeFlashTimer <= 0) {
          this.altGameModeFlashTimer = null;
          this.tRex.setFlashing(false);
          this.enableAltGameMode();
        } else if (this.altGameModeFlashTimer > 0) {
          this.altGameModeFlashTimer -= deltaTime;
          this.tRex.update(deltaTime);
          deltaTime = 0;
        }
      }
      this.time = now;
      if (this.playing) {
        assert(this.distanceMeter);
        assert(this.horizon);
        assert(this.canvasCtx);
        this.clearCanvas();
        if (this.altGameModeActive && this.fadeInTimer <= this.config.fadeDuration) {
          this.fadeInTimer += deltaTime / 1e3;
          this.canvasCtx.globalAlpha = this.fadeInTimer;
        } else {
          this.canvasCtx.globalAlpha = 1;
        }
        if (this.tRex.jumping) {
          this.tRex.updateJump(deltaTime);
        }
        this.runningTime += deltaTime;
        const hasObstacles = this.runningTime > this.config.clearTime;
        if (this.tRex.jumpCount === 1 && !this.playingIntro) {
          this.playIntro();
        }
        if (this.playingIntro) {
          this.horizon.update(
            0,
            this.currentSpeed,
            hasObstacles,
            /* showNightMode = */
            false
          );
        } else if (!this.crashed) {
          const showNightMode = this.isDarkMode !== this.inverted;
          deltaTime = !this.activated ? 0 : deltaTime;
          this.horizon.update(
            deltaTime,
            this.currentSpeed,
            hasObstacles,
            showNightMode
          );
        }
        const firstObstacle = this.horizon.obstacles[0];
        let collision = hasObstacles && firstObstacle && this.checkForCollision(firstObstacle, this.tRex);
        if (this.hasAudioCuesInternal && hasObstacles) {
          assert(firstObstacle);
          const jumpObstacle = firstObstacle.typeConfig.type !== "collectable";
          if (!firstObstacle.jumpAlerted) {
            const threshold = this.config.audiocueProximityThreshold;
            const adjProximityThreshold = threshold + threshold * Math.log10(this.currentSpeed / this.config.speed);
            if (firstObstacle.xPos < adjProximityThreshold) {
              if (jumpObstacle) {
                this.getGeneratedSoundFx().jump();
              }
              firstObstacle.jumpAlerted = true;
            }
          }
        }
        if (this.isAltGameModeEnabled() && collision && firstObstacle && firstObstacle.typeConfig.type === "collectable") {
          this.horizon.removeFirstObstacle();
          this.tRex.setFlashing(true);
          collision = false;
          this.altGameModeFlashTimer = this.config.flashDuration;
          this.runningTime = 0;
          if (this.hasAudioCuesInternal) {
            this.getGeneratedSoundFx().collect();
          }
        }
        if (!collision) {
          this.distanceRan += this.currentSpeed * deltaTime / this.msPerFrame;
          if (this.currentSpeed < this.config.maxSpeed) {
            this.currentSpeed += this.config.acceleration;
          }
        } else {
          this.gameOver();
        }
        const playAchievementSound = this.distanceMeter.update(deltaTime, Math.ceil(this.distanceRan));
        if (!this.hasAudioCuesInternal && playAchievementSound) {
          this.playSound(this.soundFx.SCORE);
        }
        if (!this.isAltGameModeEnabled()) {
          if (this.invertTimer > this.config.invertFadeDuration) {
            this.invertTimer = 0;
            this.invertTrigger = false;
            this.invert(false);
          } else if (this.invertTimer) {
            this.invertTimer += deltaTime;
          } else {
            const actualDistance = this.distanceMeter.getActualDistance(Math.ceil(this.distanceRan));
            if (actualDistance > 0) {
              this.invertTrigger = !(actualDistance % this.config.invertDistance);
              if (this.invertTrigger && this.invertTimer === 0) {
                this.invertTimer += deltaTime;
                this.invert(false);
              }
            }
          }
        }
      }
      if (this.playing || !this.activated && this.tRex.blinkCount < this.config.maxBlinkCount) {
        this.tRex.update(deltaTime);
        this.scheduleNextUpdate();
      }
    }
    handleEvent(e) {
      switch (e.type) {
        case "keydown" /* KEYDOWN */:
        case "touchstart" /* TOUCHSTART */:
        case "pointerdown" /* POINTERDOWN */:
          this.onKeyDown(e);
          break;
        case "keyup" /* KEYUP */:
        case "touchend" /* TOUCHEND */:
        case "pointerup" /* POINTERUP */:
          this.onKeyUp(e);
          break;
        case "gamepadconnected" /* GAMEPADCONNECTED */:
          this.onGamepadConnected();
          break;
        default:
      }
    }
    /**
     * Initialize audio cues if activated by focus on the canvas element.
     */
    handleCanvasKeyPress(e) {
      if (!this.activated && !this.hasAudioCuesInternal) {
        this.toggleSpeed();
        this.hasAudioCuesInternal = true;
        this.generatedSoundFx = new GeneratedSoundFx();
        this.config.clearTime *= 1.2;
      } else if (e instanceof KeyboardEvent && runnerKeycodes.jump.includes(e.keyCode)) {
        this.onKeyDown(e);
      }
    }
    /**
     * Prevent space key press from scrolling.
     */
    preventScrolling(e) {
      if (e.keyCode === 32) {
        e.preventDefault();
      }
    }
    /**
     * Toggle speed setting if toggle is shown.
     */
    toggleSpeed() {
      if (this.hasAudioCuesInternal) {
        assert(this.slowSpeedCheckbox);
        const speedChange = this.hasSlowdown !== this.slowSpeedCheckbox.checked;
        if (speedChange) {
          assert(this.horizon);
          assert(this.tRex);
          this.hasSlowdownInternal = this.slowSpeedCheckbox.checked;
          const updatedConfig = this.hasSlowdown ? slowModeConfig : normalModeConfig;
          this.config = Object.assign(defaultBaseConfig, updatedConfig);
          this.currentSpeed = updatedConfig.speed;
          this.tRex.enableSlowConfig();
          this.horizon.adjustObstacleSpeed();
        }
        if (this.playing) {
          this.disableSpeedToggle(true);
        }
      }
    }
    /**
     * Show the speed toggle.
     * From focus event or when audio cues are activated.
     */
    showSpeedToggle(e) {
      const isFocusEvent = e && e.type === "focus";
      if (this.hasAudioCuesInternal || isFocusEvent) {
        assert(this.slowSpeedCheckboxLabel);
        this.slowSpeedCheckboxLabel.classList.toggle(
          HIDDEN_CLASS,
          isFocusEvent ? false : !this.crashed
        );
      }
    }
    /**
     * Disable the speed toggle.
     */
    disableSpeedToggle(disable) {
      assert(this.slowSpeedCheckbox);
      if (disable) {
        this.slowSpeedCheckbox.setAttribute("disabled", "disabled");
      } else {
        this.slowSpeedCheckbox.removeAttribute("disabled");
      }
    }
    /**
     * Bind relevant key / mouse / touch listeners.
     */
    startListening() {
      assert(this.containerEl);
      assert(this.canvas);
      this.containerEl.addEventListener(
        "keydown" /* KEYDOWN */,
        this.handleCanvasKeyPress.bind(this)
      );
      if (!IS_MOBILE) {
        this.containerEl.addEventListener(
          "focus" /* FOCUS */,
          this.showSpeedToggle.bind(this)
        );
      }
      this.canvas.addEventListener(
        "keydown" /* KEYDOWN */,
        this.preventScrolling.bind(this)
      );
      this.canvas.addEventListener(
        "keyup" /* KEYUP */,
        this.preventScrolling.bind(this)
      );
      document.addEventListener("keydown" /* KEYDOWN */, this);
      document.addEventListener("keyup" /* KEYUP */, this);
      this.containerEl.addEventListener("touchstart" /* TOUCHSTART */, this);
      document.addEventListener("pointerdown" /* POINTERDOWN */, this);
      document.addEventListener("pointerup" /* POINTERUP */, this);
      if (this.isArcadeMode()) {
        window.addEventListener("gamepadconnected" /* GAMEPADCONNECTED */, this);
      }
    }
    /**
     * Process keydown.
     */
    onKeyDown(e) {
      if (IS_MOBILE && this.playing) {
        e.preventDefault();
      }
      if (this.isCanvasInView()) {
        if (e instanceof KeyboardEvent && runnerKeycodes.jump.includes(e.keyCode) && e.target === this.slowSpeedCheckbox) {
          return;
        }
        if (!this.crashed && !this.paused) {
          const isMobileMouseInput = IS_MOBILE && e instanceof PointerEvent && e.type === "pointerdown" /* POINTERDOWN */ && e.pointerType === "mouse" && (e.target === this.containerEl || IS_IOS && (e.target === this.touchController || e.target === this.canvas));
          assert(this.tRex);
          if (e instanceof KeyboardEvent && runnerKeycodes.jump.includes(e.keyCode) || e.type === "touchstart" /* TOUCHSTART */ || isMobileMouseInput) {
            e.preventDefault();
            if (!this.playing) {
              if (!this.touchController && e.type === "touchstart" /* TOUCHSTART */) {
                this.createTouchController();
              }
              if (isMobileMouseInput) {
                this.handleCanvasKeyPress(e);
              }
              this.loadSounds();
              this.setPlayStatus(true);
              this.update();
              if (window.errorPageController) {
                window.errorPageController.trackEasterEgg();
              }
            }
            if (!this.tRex.jumping && !this.tRex.ducking) {
              if (this.hasAudioCuesInternal) {
                this.getGeneratedSoundFx().cancelFootSteps();
              } else {
                this.playSound(this.soundFx.BUTTON_PRESS);
              }
              this.tRex.startJump(this.currentSpeed);
            }
          } else if (this.playing && e instanceof KeyboardEvent && runnerKeycodes.duck.includes(e.keyCode)) {
            e.preventDefault();
            if (this.tRex.jumping) {
              this.tRex.setSpeedDrop();
            } else if (!this.tRex.jumping && !this.tRex.ducking) {
              this.tRex.setDuck(true);
            }
          }
        }
      }
    }
    /**
     * Process key up.
     */
    onKeyUp(e) {
      assert(this.tRex);
      const keyCode = "keyCode" in e ? e.keyCode : 0;
      const isjumpKey = runnerKeycodes.jump.includes(keyCode) || e.type === "touchend" /* TOUCHEND */ || e.type === "pointerup" /* POINTERUP */;
      if (this.isRunning() && isjumpKey) {
        this.tRex.endJump();
      } else if (runnerKeycodes.duck.includes(keyCode)) {
        this.tRex.speedDrop = false;
        this.tRex.setDuck(false);
      } else if (this.crashed) {
        const deltaTime = getTimeStamp() - this.time;
        if (this.isCanvasInView() && (runnerKeycodes.restart.includes(keyCode) || this.isLeftClickOnCanvas(e) || deltaTime >= this.config.gameoverClearTime && runnerKeycodes.jump.includes(keyCode))) {
          this.handleGameOverClicks(e);
        }
      } else if (this.paused && isjumpKey) {
        this.tRex.reset();
        this.play();
      }
    }
    /**
     * Process gamepad connected event.
     */
    onGamepadConnected() {
      if (!this.pollingGamepads) {
        this.pollGamepadState();
      }
    }
    /**
     * rAF loop for gamepad polling.
     */
    pollGamepadState() {
      const gamepads = navigator.getGamepads();
      this.pollActiveGamepad(gamepads);
      this.pollingGamepads = true;
      requestAnimationFrame(this.pollGamepadState.bind(this));
    }
    /**
     * Polls for a gamepad with the jump button pressed. If one is found this
     * becomes the "active" gamepad and all others are ignored.
     */
    pollForActiveGamepad(gamepads) {
      for (const [i, gamepad] of gamepads.entries()) {
        if (gamepad && gamepad.buttons.length > 0 && gamepad.buttons[0].pressed) {
          this.gamepadIndex = i;
          this.pollActiveGamepad(gamepads);
          return;
        }
      }
    }
    /**
     * Polls the chosen gamepad for button presses and generates KeyboardEvents
     * to integrate with the rest of the game logic.
     */
    pollActiveGamepad(gamepads) {
      if (this.gamepadIndex === void 0) {
        this.pollForActiveGamepad(gamepads);
        return;
      }
      const gamepad = gamepads[this.gamepadIndex];
      if (!gamepad) {
        this.gamepadIndex = void 0;
        this.pollForActiveGamepad(gamepads);
        return;
      }
      this.pollGamepadButton(gamepad, 0, 38);
      if (gamepad.buttons.length >= 2) {
        this.pollGamepadButton(gamepad, 1, 40);
      }
      if (gamepad.buttons.length >= 10) {
        this.pollGamepadButton(gamepad, 9, 13);
      }
      this.previousGamepad = gamepad;
    }
    /**
     * Generates a key event based on a gamepad button.
     */
    pollGamepadButton(gamepad, buttonIndex, keyCode) {
      const state = gamepad.buttons[buttonIndex]?.pressed || false;
      let previousState = false;
      if (this.previousGamepad) {
        previousState = this.previousGamepad.buttons[buttonIndex]?.pressed || false;
      }
      if (state !== previousState) {
        const e = new KeyboardEvent(
          state ? "keydown" /* KEYDOWN */ : "keyup" /* KEYUP */,
          { keyCode }
        );
        document.dispatchEvent(e);
      }
    }
    /**
     * Handle interactions on the game over screen state.
     * A user is able to tap the high score twice to reset it.
     */
    handleGameOverClicks(e) {
      if (e.target !== this.slowSpeedCheckbox) {
        assert(this.distanceMeter);
        e.preventDefault();
        if (this.distanceMeter.hasClickedOnHighScore(e) && this.highestScore) {
          if (this.distanceMeter.isHighScoreFlashing()) {
            this.saveHighScore(0, true);
            this.distanceMeter.resetHighScore();
          } else {
            this.distanceMeter.startHighScoreFlashing();
          }
        } else {
          this.distanceMeter.cancelHighScoreFlashing();
          this.restart();
        }
      }
    }
    /**
     * Returns whether the event was a left click on canvas.
     * On Windows right click is registered as a click.
     */
    isLeftClickOnCanvas(e) {
      if (!(e instanceof MouseEvent)) {
        return false;
      }
      return e.button != null && e.button < 2 && e.type === "pointerup" /* POINTERUP */ && (e.target === this.canvas || IS_MOBILE && this.hasAudioCuesInternal && e.target === this.containerEl);
    }
    /**
     * RequestAnimationFrame wrapper.
     */
    scheduleNextUpdate() {
      if (!this.updatePending) {
        this.updatePending = true;
        this.raqId = requestAnimationFrame(this.update.bind(this));
      }
    }
    /**
     * Whether the game is running.
     */
    isRunning() {
      return !!this.raqId;
    }
    /**
     * Set the initial high score as stored in the user's profile.
     */
    initializeHighScore(highScore) {
      assert(this.distanceMeter);
      this.syncHighestScore = true;
      highScore = Math.ceil(highScore);
      if (highScore < this.highestScore) {
        if (window.errorPageController) {
          window.errorPageController.updateEasterEggHighScore(this.highestScore);
        }
        return;
      }
      this.highestScore = highScore;
      this.distanceMeter.setHighScore(this.highestScore);
    }
    /**
     * Sets the current high score and saves to the profile if available.
     * @param distanceRan Total distance ran.
     * @param  resetScore Whether to reset the score.
     */
    saveHighScore(distanceRan, resetScore) {
      assert(this.distanceMeter);
      this.highestScore = Math.ceil(distanceRan);
      this.distanceMeter.setHighScore(this.highestScore);
      if (this.syncHighestScore && window.errorPageController) {
        if (resetScore) {
          window.errorPageController.resetEasterEggHighScore();
        } else {
          window.errorPageController.updateEasterEggHighScore(this.highestScore);
        }
      }
    }
    /**
     * Game over state.
     */
    gameOver() {
      assert(this.distanceMeter);
      assert(this.tRex);
      assert(this.containerEl);
      this.playSound(this.soundFx.HIT);
      vibrate(200);
      this.stop();
      this.crashed = true;
      this.distanceMeter.achievement = false;
      this.tRex.update(100, 0 /* CRASHED */);
      if (!this.gameOverPanel) {
        const origSpriteDef = IS_HIDPI ? spriteDefinitionByType.original.hdpi : spriteDefinitionByType.original.ldpi;
        if (this.canvas) {
          if (this.isAltGameModeEnabled()) {
            this.gameOverPanel = new GameOverPanel(
              this.canvas,
              origSpriteDef.textSprite,
              origSpriteDef.restart,
              this.dimensions,
              /* imageSpriteProvider= */
              this,
              origSpriteDef.altGameEnd,
              this.altGameModeActive
            );
          } else {
            this.gameOverPanel = new GameOverPanel(
              this.canvas,
              origSpriteDef.textSprite,
              origSpriteDef.restart,
              this.dimensions,
              /* imageSpriteProvider= */
              this
            );
          }
        }
      }
      assert(this.gameOverPanel);
      this.gameOverPanel.draw(this.altGameModeActive, this.tRex);
      if (this.distanceRan > this.highestScore) {
        this.saveHighScore(this.distanceRan);
      }
      this.time = getTimeStamp();
      if (this.hasAudioCuesInternal) {
        this.getGeneratedSoundFx().stopAll();
        assert(this.containerEl);
        this.announcePhrase(
          getA11yString("dinoGameA11yGameOver" /* GAME_OVER */).replace(
            "$1",
            this.distanceMeter.getActualDistance(this.distanceRan).toString()
          ) + " " + getA11yString("dinoGameA11yHighScore" /* HIGH_SCORE */).replace(
            "$1",
            this.distanceMeter.getActualDistance(this.highestScore).toString()
          )
        );
        this.containerEl.setAttribute(
          "title",
          getA11yString("dinoGameA11yAriaLabel" /* ARIA_LABEL */)
        );
      }
      this.showSpeedToggle();
      this.disableSpeedToggle(false);
    }
    stop() {
      this.setPlayStatus(false);
      this.paused = true;
      cancelAnimationFrame(this.raqId);
      this.raqId = 0;
      if (this.hasAudioCuesInternal) {
        this.getGeneratedSoundFx().stopAll();
      }
    }
    play() {
      if (!this.crashed) {
        assert(this.tRex);
        this.setPlayStatus(true);
        this.paused = false;
        this.tRex.update(0, 3 /* RUNNING */);
        this.time = getTimeStamp();
        this.update();
        if (this.hasAudioCuesInternal) {
          this.getGeneratedSoundFx().background();
        }
      }
    }
    restart() {
      if (!this.raqId) {
        assert(this.containerEl);
        assert(this.gameOverPanel);
        assert(this.tRex);
        assert(this.horizon);
        assert(this.distanceMeter);
        this.playCount++;
        this.runningTime = 0;
        this.setPlayStatus(true);
        this.toggleSpeed();
        this.paused = false;
        this.crashed = false;
        this.distanceRan = 0;
        this.setSpeed(this.config.speed);
        this.time = getTimeStamp();
        this.containerEl.classList.remove("crashed" /* CRASHED */);
        this.clearCanvas();
        this.distanceMeter.reset();
        this.horizon.reset();
        this.tRex.reset();
        this.playSound(this.soundFx.BUTTON_PRESS);
        this.invert(true);
        this.update();
        this.gameOverPanel.reset();
        if (this.hasAudioCuesInternal) {
          this.getGeneratedSoundFx().background();
        }
        this.containerEl.setAttribute("title", getA11yString("dinoGameA11yJump" /* JUMP */));
        this.announcePhrase(getA11yString("dinoGameA11yStartGame" /* STARTED */));
      }
    }
    setPlayStatus(isPlaying) {
      if (this.touchController) {
        this.touchController.classList.toggle(HIDDEN_CLASS, !isPlaying);
      }
      this.playing = isPlaying;
    }
    /**
     * Whether the game should go into arcade mode.
     */
    isArcadeMode() {
      return document.title.startsWith(ARCADE_MODE_URL, IS_RTL ? 1 : 0);
    }
    /**
     * Hides offline messaging for a fullscreen game only experience.
     */
    setArcadeMode() {
      document.body.classList.add("arcade-mode" /* ARCADE_MODE */);
      this.setArcadeModeContainerScale();
    }
    /**
     * Sets the scaling for arcade mode.
     */
    setArcadeModeContainerScale() {
      assert(this.containerEl);
      const windowHeight = window.innerHeight;
      const scaleHeight = windowHeight / this.dimensions.height;
      const scaleWidth = window.innerWidth / this.dimensions.width;
      const scale = Math.max(1, Math.min(scaleHeight, scaleWidth));
      const scaledCanvasHeight = this.dimensions.height * scale;
      const translateY = Math.ceil(Math.max(
        0,
        (windowHeight - scaledCanvasHeight - this.config.arcadeModeInitialTopPosition) * this.config.arcadeModeTopPositionPercent
      )) * window.devicePixelRatio;
      const cssScale = IS_RTL ? -scale + "," + scale : scale;
      this.containerEl.style.transform = "scale(" + cssScale + ") translateY(" + translateY + "px)";
    }
    /**
     * Pause the game if the tab is not in focus.
     */
    onVisibilityChange(e) {
      if (document.hidden || e.type === "blur" || document.visibilityState !== "visible") {
        this.stop();
      } else if (!this.crashed) {
        assert(this.tRex);
        this.tRex.reset();
        this.play();
      }
    }
    /**
     * Play a sound.
     */
    playSound(soundBuffer) {
      if (soundBuffer) {
        assert(this.audioContext);
        const sourceNode = this.audioContext.createBufferSource();
        sourceNode.buffer = soundBuffer;
        sourceNode.connect(this.audioContext.destination);
        sourceNode.start(0);
      }
    }
    /**
     * Inverts the current page / canvas colors.
     * @param reset Whether to reset colors.
     */
    invert(reset) {
      const htmlEl = document.firstElementChild;
      assert(htmlEl);
      if (reset) {
        htmlEl.classList.toggle("inverted" /* INVERTED */, false);
        this.invertTimer = 0;
        this.inverted = false;
      } else {
        this.inverted = htmlEl.classList.toggle("inverted" /* INVERTED */, this.invertTrigger);
      }
    }
    /**
     * For screen readers make an announcement to the live region.
     * @param phrase Sentence to speak.
     */
    announcePhrase(phrase) {
      if (this.a11yStatusEl) {
        this.a11yStatusEl.textContent = "";
        this.a11yStatusEl.textContent = phrase;
      }
    }
    /**
     * Check for a collision.
     * @param obstacle Obstacle object.
     * @param tRex T-rex object.
     * @param canvasCtx Optional canvas context for drawing collision boxes.
     */
    checkForCollision(obstacle, tRex, canvasCtx) {
      const tRexBox = new CollisionBox(
        tRex.xPos + 1,
        tRex.yPos + 1,
        tRex.config.width - 2,
        tRex.config.height - 2
      );
      const obstacleBox = new CollisionBox(
        obstacle.xPos + 1,
        obstacle.yPos + 1,
        obstacle.typeConfig.width * obstacle.size - 2,
        obstacle.typeConfig.height - 2
      );
      if (canvasCtx) {
        drawCollisionBoxes(canvasCtx, tRexBox, obstacleBox);
      }
      if (boxCompare(tRexBox, obstacleBox)) {
        const collisionBoxes2 = obstacle.collisionBoxes;
        let tRexCollisionBoxes = [];
        if (this.isAltGameModeEnabled()) {
          const runnerSpriteDefinition = this.getSpriteDefinition();
          assert(runnerSpriteDefinition);
          assert(runnerSpriteDefinition.tRex);
          tRexCollisionBoxes = runnerSpriteDefinition.tRex.collisionBoxes;
        } else {
          tRexCollisionBoxes = tRex.getCollisionBoxes();
        }
        for (const tRexCollisionBox of tRexCollisionBoxes) {
          for (const obstacleCollixionBox of collisionBoxes2) {
            const adjTrexBox = createAdjustedCollisionBox(tRexCollisionBox, tRexBox);
            const adjObstacleBox = createAdjustedCollisionBox(obstacleCollixionBox, obstacleBox);
            const crashed = boxCompare(adjTrexBox, adjObstacleBox);
            if (canvasCtx) {
              drawCollisionBoxes(canvasCtx, adjTrexBox, adjObstacleBox);
            }
            if (crashed) {
              return [adjTrexBox, adjObstacleBox];
            }
          }
        }
      }
      return null;
    }
  };
  function updateCanvasScaling(canvas, width, height) {
    const context = canvas.getContext("2d");
    assert(context);
    const devicePixelRatio = Math.floor(window.devicePixelRatio) || 1;
    const backingStoreRatio = "webkitBackingStorePixelRatio" in context ? Math.floor(context.webkitBackingStorePixelRatio) : 1;
    const ratio = devicePixelRatio / backingStoreRatio;
    if (devicePixelRatio !== backingStoreRatio) {
      const oldWidth = width || canvas.width;
      const oldHeight = height || canvas.height;
      canvas.width = oldWidth * ratio;
      canvas.height = oldHeight * ratio;
      canvas.style.width = oldWidth + "px";
      canvas.style.height = oldHeight + "px";
      context.scale(ratio, ratio);
      return true;
    } else if (devicePixelRatio === 1) {
      canvas.style.width = canvas.width + "px";
      canvas.style.height = canvas.height + "px";
    }
    return false;
  }
  function getA11yString(stringName) {
    return loadTimeData.valueExists(stringName) ? loadTimeData.getString(stringName) : "";
  }
  function vibrate(duration) {
    if (IS_MOBILE && window.navigator.vibrate) {
      window.navigator.vibrate(duration);
    }
  }
  function createCanvas(container, width, height, classname) {
    const canvas = document.createElement("canvas");
    canvas.className = classname ? "runner-canvas " + classname : "runner-canvas" /* CANVAS */;
    canvas.width = width;
    canvas.height = height;
    container.appendChild(canvas);
    return canvas;
  }
  function decodeBase64ToArrayBuffer(base64String) {
    const len = base64String.length / 4 * 3;
    const str = atob(base64String);
    const arrayBuffer = new ArrayBuffer(len);
    const bytes = new Uint8Array(arrayBuffer);
    for (let i = 0; i < len; i++) {
      bytes[i] = str.charCodeAt(i);
    }
    return bytes.buffer;
  }
  function createAdjustedCollisionBox(box, adjustment) {
    return new CollisionBox(
      box.x + adjustment.x,
      box.y + adjustment.y,
      box.width,
      box.height
    );
  }
  function drawCollisionBoxes(canvasCtx, tRexBox, obstacleBox) {
    canvasCtx.save();
    canvasCtx.strokeStyle = "#f00";
    canvasCtx.strokeRect(tRexBox.x, tRexBox.y, tRexBox.width, tRexBox.height);
    canvasCtx.strokeStyle = "#0f0";
    canvasCtx.strokeRect(
      obstacleBox.x,
      obstacleBox.y,
      obstacleBox.width,
      obstacleBox.height
    );
    canvasCtx.restore();
  }
  function boxCompare(tRexBox, obstacleBox) {
    const tRexBoxX = tRexBox.x;
    const tRexBoxY = tRexBox.y;
    const obstacleBoxX = obstacleBox.x;
    const obstacleBoxY = obstacleBox.y;
    if (tRexBoxX < obstacleBoxX + obstacleBox.width && tRexBoxX + tRexBox.width > obstacleBoxX && tRexBoxY < obstacleBoxY + obstacleBox.height && tRexBox.height + tRexBoxY > obstacleBoxY) {
      return true;
    }
    return false;
  }
  return __toCommonJS(offline_exports);
})();
