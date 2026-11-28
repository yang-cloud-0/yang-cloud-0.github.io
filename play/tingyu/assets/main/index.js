System.register("chunks:///_virtual/ArenaGame.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './GameModel.ts', './SaveStore.ts', './RankedRival.ts', './Assist.ts', './HudTheme.ts', './Ranked.ts', './WorldPainter.ts', './World.ts', './TrialRoute.ts'], function (exports) {
  var _inheritsLoose, _createForOfIteratorHelperLoose, _extends, cclegacy, _decorator, Color, profiler, view, ResolutionPolicy, resources, Font, Label, Texture2D, SpriteFrame, Rect, Size, Vec2, AudioSource, AudioClip, input, Input, game, Game, screen, Node, Layers, UITransform, Sprite, Graphics, BlockInputEvents, KeyCode, Vec3, UIOpacity, sys, Component, talentNames, cost, buy, Model, enemyWindup, SaveStore, RankedRival, AdaptiveDirector, AutoPilot, advance, themeFor, targetScore, freshRank, rankName, trialScore, settleRank, WorldPainter, moodNames, weatherNames, normalizeRouteRecord, RELICS;
  return {
    setters: [function (module) {
      _inheritsLoose = module.inheritsLoose;
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
      _decorator = module._decorator;
      Color = module.Color;
      profiler = module.profiler;
      view = module.view;
      ResolutionPolicy = module.ResolutionPolicy;
      resources = module.resources;
      Font = module.Font;
      Label = module.Label;
      Texture2D = module.Texture2D;
      SpriteFrame = module.SpriteFrame;
      Rect = module.Rect;
      Size = module.Size;
      Vec2 = module.Vec2;
      AudioSource = module.AudioSource;
      AudioClip = module.AudioClip;
      input = module.input;
      Input = module.Input;
      game = module.game;
      Game = module.Game;
      screen = module.screen;
      Node = module.Node;
      Layers = module.Layers;
      UITransform = module.UITransform;
      Sprite = module.Sprite;
      Graphics = module.Graphics;
      BlockInputEvents = module.BlockInputEvents;
      KeyCode = module.KeyCode;
      Vec3 = module.Vec3;
      UIOpacity = module.UIOpacity;
      sys = module.sys;
      Component = module.Component;
    }, function (module) {
      talentNames = module.talentNames;
      cost = module.cost;
      buy = module.buy;
      Model = module.Model;
      enemyWindup = module.enemyWindup;
    }, function (module) {
      SaveStore = module.SaveStore;
    }, function (module) {
      RankedRival = module.RankedRival;
    }, function (module) {
      AdaptiveDirector = module.AdaptiveDirector;
      AutoPilot = module.AutoPilot;
      advance = module.advance;
    }, function (module) {
      themeFor = module.themeFor;
    }, function (module) {
      targetScore = module.targetScore;
      freshRank = module.freshRank;
      rankName = module.rankName;
      trialScore = module.trialScore;
      settleRank = module.settleRank;
    }, function (module) {
      WorldPainter = module.WorldPainter;
    }, function (module) {
      moodNames = module.moodNames;
      weatherNames = module.weatherNames;
    }, function (module) {
      normalizeRouteRecord = module.normalizeRouteRecord;
      RELICS = module.RELICS;
    }],
    execute: function () {
      var _dec, _class;
      cclegacy._RF.push({}, "64644fop65E9p4pAUExdg4F", "ArenaGame", undefined);
      var ccclass = _decorator.ccclass;
      var ink = new Color(14, 30, 37, 235),
        paper = new Color(231, 226, 207),
        cyan = new Color(116, 204, 202),
        gold = new Color(242, 200, 127),
        red = new Color(227, 106, 87);
      var ArenaGame = exports('ArenaGame', (_dec = ccclass('ArenaGame'), _dec(_class = /*#__PURE__*/function (_Component) {
        _inheritsLoose(ArenaGame, _Component);
        function ArenaGame() {
          var _this;
          for (var _len = arguments.length, args = new Array(_len), _key = 0; _key < _len; _key++) {
            args[_key] = arguments[_key];
          }
          _this = _Component.call.apply(_Component, [this].concat(args)) || this;
          _this.webOverlay = false;
          _this.webStick = {
            x: 0,
            y: 0
          };
          _this.webClock = 1;
          _this.rival = null;
          _this.rivalLabel = null;
          _this.routePanel = null;
          _this.palette = themeFor('wander', 'sun');
          _this.themeKey = '';
          _this.surfaces = [];
          _this.themedText = [];
          _this.themedAccents = [];
          _this.rings = [];
          _this.pauseLayer = null;
          _this.director = new AdaptiveDirector();
          _this.pilot = new AutoPilot();
          _this.takeover = false;
          _this.adaptive = true;
          _this.speed = 1;
          _this.humanUntil = 0;
          _this.speedLabel = void 0;
          _this.aiLabel = void 0;
          _this.bountyLabel = void 0;
          _this.directorLabel = void 0;
          _this.adaptiveLabel = void 0;
          _this.sessionClock = 0;
          _this.heroFrames = [];
          _this.heroFrameIndex = -1;
          _this.animationClock = 0;
          _this.trainingTab = 'base';
          _this.uiFont = null;
          _this.slot = 0;
          _this.growthWidgets = [];
          _this.skillPositions = new Map();
          _this.skillStatuses = new Map();
          _this.stickThumb = null;
          _this.spriteCache = new Map();
          _this.requested = new Set();
          _this.fxViews = new Map();
          _this.fxRoot = void 0;
          _this.meters = void 0;
          _this.sound = void 0;
          _this.music = void 0;
          _this.clips = new Map();
          _this.heard = new WeakSet();
          _this.muted = false;
          _this.worldPainter = null;
          _this.weatherGfx = void 0;
          _this.envLabel = void 0;
          _this.moodLabel = void 0;
          _this.theme = 'qingxuan';
          _this.climateClock = 0;
          _this.root = void 0;
          _this.sceneRoot = void 0;
          _this.actors = void 0;
          _this.hud = void 0;
          _this.info = void 0;
          _this.gfx = void 0;
          _this.playerNode = void 0;
          _this.views = new Map();
          _this.keys = new Set();
          _this.move = {
            x: 0,
            y: 0
          };
          _this.stick = {
            x: 0,
            y: 0
          };
          _this.stickId = null;
          _this.origin = {
            x: 0,
            y: 0
          };
          _this.enragedGuards = new Set();
          _this.screenShake = 0;
          _this.dashGhosts = [];
          _this.seenFinisher = new WeakSet();
          _this.store = new SaveStore(sys.localStorage);
          _this.profile = void 0;
          _this.model = null;
          _this.page = 'menu';
          _this.auto = true;
          _this.saveClock = 0;
          _this.saveMessage = '自动存档';
          _this.buttons = new Map();
          _this.chargeTouch = null;
          _this.webControl = function (event) {
            var d = event.detail;
            if (!d || typeof d.action !== 'string') return;
            var action = d.action,
              m = _this.model;
            if (action === 'stick') {
              _this.webStick = _this.page === 'play' && Number.isFinite(d.x) && Number.isFinite(d.y) ? {
                x: Math.max(-1, Math.min(1, d.x)),
                y: Math.max(-1, Math.min(1, d.y))
              } : {
                x: 0,
                y: 0
              };
              if (Math.hypot(_this.webStick.x, _this.webStick.y) > .05) _this.humanUntil = _this.sessionClock + 2;
              return;
            }
            if (action === 'speed') {
              var speed = Number(d.speed);
              if (![1, 2, 3, 4].includes(speed)) return;
              if (speed === 4 && (_this.profile.memberUntil || 0) <= Date.now()) _this.membership();else {
                _this.speed = speed;
                _this.persist();
              }
            } else if (action === 'start' || action === 'restart') _this.startRun(false, action === 'restart' ? m == null ? void 0 : m.mode : undefined);else if (action === 'expedition') _this.showExpedition();else if (action === 'expedition-start' && _this.page === 'expedition') _this.startRun(false, 'expedition');else if (action === 'route-relic' && _this.page === 'play' && typeof d.relic === 'string') _this.selectRelic(d.relic);else if (action === 'continue') _this.startRun(!!_this.profile.run);else if (action === 'pause') {
              if (_this.page === 'pause') _this.resumeGame();else _this.pauseGame('点击继续恢复操作');
            } else if (action === 'resume') _this.resumeGame();else if (action === 'save-menu' || action === 'menu') {
              _this.persist();
              _this.menu();
            } else if (action === 'back') _this.profile.run ? _this.startRun(true) : _this.menu();else if (action === 'loadout') _this.loadout();else if (action === 'training') {
              _this.persist();
              _this.model = null;
              _this.training();
            } else if (action === 'settings') _this.options();else if (action === 'ranked') _this.ranked();else if (action === 'membership') _this.membership();else if (action === 'member-trial') {
              if ((_this.profile.memberUntil || 0) <= Date.now()) _this.profile.memberUntil = Date.now() + 86400000;
              _this.speed = 4;
              _this.persist();
              _this.profile.run ? _this.startRun(true) : _this.menu();
            } else if (action === 'takeover' && (!m || m.mode === 'explore')) {
              _this.takeover = !_this.takeover;
              _this.persist();
            } else if (action === 'adaptive' && (!m || m.mode === 'explore')) {
              _this.adaptive = !_this.adaptive;
              _this.persist();
            } else if (action === 'auto') {
              _this.auto = !_this.auto;
            } else if (action === 'mood') {
              var _this$profile$setting;
              var list = ['wander', 'warm', 'rainy', 'frost'],
                old = (m == null ? void 0 : m.world.mood) || ((_this$profile$setting = _this.profile.settings) == null ? void 0 : _this$profile$setting.mood) || 'wander',
                next = list[(list.indexOf(old) + 1) % 4];
              if (m) {
                var _this$rival;
                m.world.setMood(next);
                (_this$rival = _this.rival) == null || _this$rival.model.world.setMood(next);
              } else {
                _this.profile.settings = {
                  speed: _this.speed,
                  takeover: _this.takeover,
                  adaptive: _this.adaptive,
                  mood: next
                };
              }
              _this.applyMood(true);
              _this.persist();
            } else if (_this.page === 'play' && m) {
              if (action === 'skill' && ['light', 'dodge', 'rain', 'heal', 'nova', 'flame', 'frost', 'storm'].includes(d.skill)) _this.skill(d.skill);
              if (action === 'charge-start') {
                _this.humanUntil = _this.sessionClock + 2;
                m.chargeBegin();
              }
              if (action === 'charge-release') m.chargeRelease();
              if (action === 'charge-cancel') m.cancelCharge();
              if (action === 'grow') m.spend(Number(d.which));
            }
            _this.sendWebState();
          };
          return _this;
        }
        var _proto = ArenaGame.prototype;
        _proto.onLoad = function onLoad() {
          var _this$profile$setting2,
            _this$profile$setting3,
            _this$profile$setting4,
            _this2 = this;
          profiler.hideStats();
          view.setDesignResolutionSize(1280, 720, ResolutionPolicy.SHOW_ALL);
          view.resizeWithBrowserSize(true);
          this.webOverlay = typeof document !== 'undefined' && !!document.getElementById('tingyu-web-controls');
          if (this.webOverlay) document.addEventListener('tingyu-control', this.webControl);
          this.root = this.node;
          var editorPreview = this.node.getChildByName('Editor Preview');
          if (editorPreview) editorPreview.active = false;
          this.profile = this.store.load();
          this.speed = ((_this$profile$setting2 = this.profile.settings) == null ? void 0 : _this$profile$setting2.speed) || 1;
          this.takeover = !!((_this$profile$setting3 = this.profile.settings) != null && _this$profile$setting3.takeover);
          this.adaptive = ((_this$profile$setting4 = this.profile.settings) == null ? void 0 : _this$profile$setting4.adaptive) !== false;
          resources.load('ui/fonts/interface', Font, function (err, font) {
            if (!err) {
              _this2.uiFont = font;
              for (var _iterator = _createForOfIteratorHelperLoose(_this2.sceneRoot.getComponentsInChildren(Label)), _step; !(_step = _iterator()).done;) {
                var label = _step.value;
                label.font = font;
              }
            }
          });
          resources.load('art/hero_v3/atlas/texture', Texture2D, function (err, texture) {
            if (!err) {
              var w = texture.width / 4,
                h = texture.height / 3;
              for (var i = 0; i < 12; i++) {
                var f = new SpriteFrame();
                f.texture = texture;
                f.rect = new Rect(i % 4 * w, Math.floor(i / 4) * h, w, h);
                f.originalSize = new Size(w, h);
                f.offset = new Vec2();
                _this2.heroFrames.push(f);
              }
              _this2.heroFrameIndex = -1;
            }
          });
          this.sound = this.node.addComponent(AudioSource);
          this.music = this.node.addComponent(AudioSource);
          this.music.loop = true;
          this.music.volume = .22;
          var _loop = function _loop() {
            var name = _arr[_i];
            resources.load('audio/sfx/' + name, AudioClip, function (err, clip) {
              if (!err) _this2.clips.set(name, clip);
            });
          };
          for (var _i = 0, _arr = ['attack_light_swish', 'attack_heavy_slice', 'hit_paper', 'rain_chain_ink', 'ui_confirm_chime', 'local_ui_click']; _i < _arr.length; _i++) {
            _loop();
          }
          resources.load('audio/music/qingxuan_loop', AudioClip, function (err, clip) {
            if (!err) _this2.music.clip = clip;
          });
          input.on(Input.EventType.KEY_DOWN, this.keyDown, this);
          input.on(Input.EventType.KEY_UP, this.keyUp, this);
          input.on(Input.EventType.TOUCH_START, this.touchStart, this);
          input.on(Input.EventType.TOUCH_MOVE, this.touchMove, this);
          input.on(Input.EventType.TOUCH_END, this.touchEnd, this);
          input.on(Input.EventType.TOUCH_CANCEL, this.touchCancel, this);
          game.on(Game.EVENT_HIDE, this.hide, this);
          screen.on('window-resize', this.resetGesture, this);
          this.menu();
        };
        _proto.resetGesture = function resetGesture() {
          var _this$model;
          this.webStick = {
            x: 0,
            y: 0
          };
          this.stick = {
            x: 0,
            y: 0
          };
          this.stickId = null;
          this.chargeTouch = null;
          this.keys.clear();
          (_this$model = this.model) == null || _this$model.cancelCharge();
        };
        _proto.onDestroy = function onDestroy() {
          if (this.webOverlay) document.removeEventListener('tingyu-control', this.webControl);
          screen.off('window-resize', this.resetGesture, this);
          this.persist();
          input.off(Input.EventType.KEY_DOWN, this.keyDown, this);
          input.off(Input.EventType.KEY_UP, this.keyUp, this);
          input.off(Input.EventType.TOUCH_START, this.touchStart, this);
          input.off(Input.EventType.TOUCH_MOVE, this.touchMove, this);
          input.off(Input.EventType.TOUCH_END, this.touchEnd, this);
          input.off(Input.EventType.TOUCH_CANCEL, this.touchCancel, this);
          game.off(Game.EVENT_HIDE, this.hide, this);
        };
        _proto.hide = function hide() {
          var _this$model2;
          this.webStick = {
            x: 0,
            y: 0
          };
          this.keys.clear();
          this.stick = {
            x: 0,
            y: 0
          };
          this.stickId = null;
          (_this$model2 = this.model) == null || _this$model2.cancelCharge();
          this.chargeTouch = null;
          this.persist();
          if (this.page === 'play') this.pauseGame('切到后台后已自动暂停');
        };
        _proto.persist = function persist() {
          var _this$model3, _this$profile$setting5;
          this.profile.settings = {
            speed: this.speed,
            takeover: this.takeover,
            adaptive: this.adaptive,
            mood: ((_this$model3 = this.model) == null ? void 0 : _this$model3.world.mood) || ((_this$profile$setting5 = this.profile.settings) == null ? void 0 : _this$profile$setting5.mood) || 'wander'
          };
          if (this.model && this.model.status === 'playing') {
            if (this.rival) this.model.rivalSave = this.rival.snapshot();
            this.profile.run = this.model.snapshot();
          }
          this.saveMessage = this.store.save(this.profile) ? '已保存' : '存档失败，请勿关闭';
        };
        _proto.makeNode = function makeNode(name, parent) {
          if (parent === void 0) {
            parent = this.sceneRoot;
          }
          var n = new Node(name);
          n.layer = Layers.Enum.UI_2D;
          parent.addChild(n);
          return n;
        };
        _proto.label = function label(text, x, y, w, h, size, parent, color) {
          if (size === void 0) {
            size = 22;
          }
          if (parent === void 0) {
            parent = this.sceneRoot;
          }
          if (color === void 0) {
            color = paper;
          }
          var n = this.makeNode('text', parent);
          n.setPosition(x, y);
          n.addComponent(UITransform).setContentSize(w, h);
          var l = n.addComponent(Label);
          if (this.uiFont) l.font = this.uiFont;
          l.enableOutline = true;
          l.outlineColor = new Color(9, 25, 31, 90);
          l.outlineWidth = 1;
          l.string = text;
          l.fontSize = size;
          l.lineHeight = size + 8;
          l.color = color;
          l.horizontalAlign = Label.HorizontalAlign.CENTER;
          l.verticalAlign = Label.VerticalAlign.CENTER;
          l.overflow = Label.Overflow.SHRINK;
          if (parent === this.sceneRoot || parent.parent === this.sceneRoot) {
            if (color === paper) this.themedText.push(l);
            if (color === cyan || color === gold) this.themedAccents.push(l);
          }
          return l;
        };
        _proto.paint = function paint(n, path) {
          var _this3 = this;
          var s = n.getComponent(Sprite);
          n.name = path;
          var cached = this.spriteCache.get(path);
          if (cached) {
            s.spriteFrame = cached;
            return;
          }
          this.requested.add(path);
          resources.load(path + '/spriteFrame', SpriteFrame, function (err, frame) {
            _this3.requested["delete"](path);
            if (!err) {
              if (path.includes('panel_ornate')) {
                frame.insetLeft = 80;
                frame.insetRight = 80;
                frame.insetTop = 80;
                frame.insetBottom = 80;
              }
              _this3.spriteCache.set(path, frame);
              if (n.isValid && n.name === path) s.spriteFrame = frame;
            }
          });
        };
        _proto.image = function image(path, x, y, w, h, parent) {
          if (parent === void 0) {
            parent = this.sceneRoot;
          }
          var n = this.makeNode(path, parent);
          n.setPosition(x, y);
          n.addComponent(UITransform).setContentSize(w, h);
          var s = n.addComponent(Sprite);
          s.sizeMode = Sprite.SizeMode.CUSTOM;
          this.paint(n, path);
          return n;
        };
        _proto.controlRing = function controlRing(g, r, soft) {
          if (soft === void 0) {
            soft = false;
          }
          g.clear();
          g.fillColor = new Color(this.palette.back.r, this.palette.back.g, this.palette.back.b, soft ? 130 : 240);
          g.circle(0, 0, r);
          g.fill();
          g.strokeColor = this.palette.accent;
          g.lineWidth = 2;
          g.circle(0, 0, r - 1);
          g.stroke();
          g.strokeColor = new Color(this.palette.accent.r, this.palette.accent.g, this.palette.accent.b, 65);
          g.lineWidth = 1;
          g.circle(0, 0, r - 6);
          g.stroke();
        };
        _proto.surface = function surface(g, w, h, r, pressed) {
          if (r === void 0) {
            r = 12;
          }
          if (pressed === void 0) {
            pressed = false;
          }
          g.clear();
          g.fillColor = pressed ? new Color(this.palette.accent.r, this.palette.accent.g, this.palette.accent.b, 80) : this.palette.back;
          g.strokeColor = new Color(this.palette.accent.r, this.palette.accent.g, this.palette.accent.b, 130);
          g.lineWidth = 1.4;
          g.roundRect(-w / 2, -h / 2, w, h, r);
          g.fill();
          g.stroke();
        };
        _proto.panel = function panel(x, y, w, h, parent) {
          if (parent === void 0) {
            parent = this.sceneRoot;
          }
          var n = this.makeNode('themed surface', parent);
          n.setPosition(x, y);
          n.addComponent(UITransform).setContentSize(w, h);
          var g = n.addComponent(Graphics);
          this.surfaces.push({
            g: g,
            w: w,
            h: h,
            r: 14
          });
          this.surface(g, w, h, 14);
          return n;
        };
        _proto.button = function button(title, x, y, w, h, fn, parent) {
          var _this4 = this;
          if (parent === void 0) {
            parent = this.sceneRoot;
          }
          var n = this.panel(x, y, w, h, parent);
          n.name = 'button ' + title;
          var g = n.getComponent(Graphics);
          this.label(title, 0, 0, w - 18, h - 8, 19, n);
          n.on(Node.EventType.TOUCH_START, function (e) {
            e.propagationStopped = true;
            n.setScale(.97, .97);
            _this4.surface(g, w, h, 14, true);
          });
          n.on(Node.EventType.TOUCH_CANCEL, function () {
            n.setScale(1, 1);
            _this4.surface(g, w, h, 14);
          });
          n.on(Node.EventType.TOUCH_END, function (e) {
            e.propagationStopped = true;
            n.setScale(1, 1);
            _this4.surface(g, w, h, 14);
            var clip = _this4.clips.get('local_ui_click');
            if (clip && !_this4.muted) _this4.sound.playOneShot(clip, .35);
            fn();
          });
          return n;
        };
        _proto.paperPanel = function paperPanel(x, y, w, h, parent) {
          if (parent === void 0) {
            parent = this.sceneRoot;
          }
          var n = this.makeNode('ornate panel', parent);
          n.setPosition(x, y);
          n.addComponent(UITransform).setContentSize(w, h);
          var skin = this.image('ui/premium/' + this.palette.skin + '/panel_ornate', 0, 0, w, h, n);
          return n;
        };
        _proto.clear = function clear() {
          var _this$model4, _this$profile$setting6, _this$model5, _this$worldPainter;
          this.webStick = {
            x: 0,
            y: 0
          };
          this.rings = [];
          this.surfaces = [];
          this.themedText = [];
          this.themedAccents = [];
          this.pauseLayer = null;
          this.routePanel = null;
          this.themeKey = '';
          this.palette = themeFor(((_this$model4 = this.model) == null ? void 0 : _this$model4.world.mood) || ((_this$profile$setting6 = this.profile.settings) == null ? void 0 : _this$profile$setting6.mood) || 'wander', ((_this$model5 = this.model) == null ? void 0 : _this$model5.world.weather) || 'sun');
          (_this$worldPainter = this.worldPainter) == null || _this$worldPainter.destroy();
          this.worldPainter = null;
          if (this.sceneRoot) this.sceneRoot.destroy();
          this.sceneRoot = new Node('Arena');
          this.sceneRoot.layer = Layers.Enum.UI_2D;
          this.root.addChild(this.sceneRoot);
          this.sceneRoot.addComponent(UITransform).setContentSize(1280, 720);
          this.theme = 'qingxuan';
          this.growthWidgets = [];
          this.skillPositions.clear();
          this.skillStatuses.clear();
          this.stickThumb = null;
          this.buttons.clear();
          this.views.clear();
          this.fxViews.clear();
          this.enragedGuards.clear();
          this.keys.clear();
          this.stick = {
            x: 0,
            y: 0
          };
          this.stickId = null;
          this.chargeTouch = null;
        };
        _proto.backdrop = function backdrop() {
          var backgrounds = {
            wander: 'qingxuan',
            warm: 'nuanyan',
            rainy: 'chimo',
            frost: 'xuanye'
          };
          this.image('art/backgrounds/' + backgrounds[this.palette.id] + '_stage', 0, 0, 1280, 720);
          var n = this.makeNode('wash');
          var g = n.addComponent(Graphics);
          g.fillColor = new Color(8, 24, 30, 95);
          g.rect(-640, -360, 1280, 720);
          g.fill();
        };
        _proto.menu = function menu() {
          var _this$music,
            _this5 = this;
          (_this$music = this.music) == null || _this$music.pause();
          this.page = 'menu';
          this.model = null;
          this.clear();
          this.backdrop();
          this.label('听 雨 · 破 墨', 0, 230, 800, 90, 52);
          this.label('无限漫游 / 墨痕远征 / 永久修炼', 0, 157, 850, 50, 24);
          this.button('全新试炼', 0, 60, 340, 66, function () {
            return _this5.startRun(false);
          });
          this.button('墨痕远征', -455, 60, 220, 66, function () {
            return _this5.showExpedition();
          });
          if (this.profile.run) this.button('继续上次试炼', 0, -22, 340, 62, function () {
            return _this5.startRun(true);
          });
          this.button('永久修炼', 0, -108, 340, 62, function () {
            return _this5.training();
          });
          this.button('AI 排位', -455, -108, 220, 62, function () {
            return _this5.ranked();
          });
          this.button('会员体验', 455, -108, 220, 62, function () {
            return _this5.membership();
          });
          this.label('修炼点 ' + this.profile.coins + '  ·  累计击破 ' + this.profile.kills + '  ·  通关 ' + this.profile.wins, 0, -205, 1000, 40, 22);
          this.label('WASD 移动 · K 蓄力 · L 闪避 · Q 雨刃 · E 回息 · F 墨潮 · G 焰息 · R 霜域 · T 天雷', 0, -272, 1150, 40, 18);
          this.label('默认自动近战；战斗升级不暂停，1 / 2 / 3 随时加点。', 0, -313, 1100, 32, 18);
        };
        _proto.showExpedition = function showExpedition() {
          var _this6 = this;
          this.page = 'expedition';
          this.model = null;
          this.clear();
          this.backdrop();
          var record = normalizeRouteRecord(this.profile.expedition);
          this.label('墨 痕 远 征', 0, 235, 850, 76, 47);
          this.label('听雨碑点亮 · 断墨桥迎战 · 回澜阵封印', 0, 140, 960, 54, 27);
          this.label('前两段各选一件遗物，离开阵眼时蓄印会回落。', 0, 70, 950, 54, 21);
          this.label(this.expeditionSummary(), 0, -12, 1050, 54, 21);
          this.label('通关奖励 36 修炼点' + (record.bestTime ? '  ·  最快 ' + record.bestTime + ' 秒' : ''), 0, -80, 900, 42, 20);
          if (this.profile.run) this.label('开启远征会替换当前未结束的试炼。', 0, -132, 900, 36, 18);
          this.button('开启远征', -180, -210, 310, 60, function () {
            return _this6.startRun(false, 'expedition');
          });
          this.button('返回渡口', 180, -210, 310, 60, function () {
            return _this6.menu();
          });
        };
        _proto.expeditionSummary = function expeditionSummary() {
          var record = normalizeRouteRecord(this.profile.expedition);
          return "\u5B8C\u6210 " + record.attempts + " \u5C40 \xB7 \u901A\u5173 " + record.clears + " \u6B21 \xB7 \u6700\u8FDC " + record.farthest + "/3 \u6BB5";
        };
        _proto.selectRelic = function selectRelic(id) {
          var _this$model6, _this$routePanel;
          if (!((_this$model6 = this.model) != null && _this$model6.selectRelic(id))) return;
          (_this$routePanel = this.routePanel) == null || _this$routePanel.destroy();
          this.routePanel = null;
          this.resetGesture();
          this.persist();
        };
        _proto.showRouteReward = function showRouteReward(m) {
          var _m$route,
            _this7 = this;
          if (this.webOverlay || this.routePanel || !((_m$route = m.route) != null && _m$route.waiting)) return;
          var layer = this.makeNode('Route reward');
          this.routePanel = layer;
          layer.addComponent(UITransform).setContentSize(1280, 720);
          layer.addComponent(BlockInputEvents);
          var shade = layer.addComponent(Graphics);
          shade.fillColor = new Color(5, 14, 24, 190);
          shade.rect(-640, -360, 1280, 720);
          shade.fill();
          this.panel(0, 0, 1000, 355, layer);
          this.label('选择一件遗物', 0, 112, 650, 56, 34, layer);
          m.route.choices.forEach(function (choice, index) {
            var _RELICS$choice = RELICS[choice],
              name = _RELICS$choice.name,
              description = _RELICS$choice.description;
            var x = (index - 1) * 306;
            _this7.label(description, x, 14, 275, 58, 19, layer);
            _this7.button(name, x, -66, 260, 66, function () {
              return _this7.selectRelic(choice);
            }, layer);
          });
        };
        _proto.training = function training() {
          var _this8 = this;
          this.page = 'training';
          this.clear();
          this.backdrop();
          this.label('修 行 录', 0, 305, 700, 60, 34);
          this.label('修炼点 ' + this.profile.coins + ' · 永久保留 · 新试炼生效', 0, 260, 900, 36, 18);
          this.button(this.trainingTab === 'base' ? '◆ 根基' : '根基', -155, 212, 270, 44, function () {
            _this8.trainingTab = 'base';
            _this8.training();
          });
          this.button(this.trainingTab === 'skills' ? '◆ 法门' : '法门', 155, 212, 270, 44, function () {
            _this8.trainingTab = 'skills';
            _this8.training();
          });
          var selected = this.trainingTab === 'base' ? ['blade', 'body', 'flow'] : ['rain', 'heal', 'nova'];
          var icons = {
            blade: 'heavy',
            body: 'focus',
            rain: 'water',
            heal: 'focus',
            nova: 'ink',
            flow: 'dodge'
          };
          selected.forEach(function (key, i) {
            var t = key,
              x = -340 + i * 340,
              p = _this8.paperPanel(x, -10, 270, 390);
            _this8.label(talentNames[t], 0, 118, 220, 45, 28, p, ink);
            _this8.image('art/icons/skill_' + icons[t], 0, 43, 78, 78, p);
            _this8.label('修行 ' + _this8.profile.nodes[t] + ' / 5', 0, -18, 220, 28, 18, p, ink);
            _this8.label(t === 'blade' ? '每级永久攻击 +1' : t === 'body' ? '每级生命上限 +8' : t === 'nova' ? '解锁全向墨潮，逐级强化' : t === 'rain' ? '逐级缩短雨刃冷却' : t === 'heal' ? '逐级增加回息恢复量' : '逐级缩短闪避冷却', 0, -63, 220, 48, 16, p, ink);
            _this8.button(_this8.profile.nodes[t] === 5 ? '修行圆满' : (_this8.profile.nodes[t] === 0 ? '解锁 ' : '提升 ') + cost(_this8.profile, t) + ' 点', 0, -131, 230, 48, function () {
              if (buy(_this8.profile, t)) {
                _this8.persist();
                _this8.training();
              } else _this8.saveMessage = '修炼点不足';
            }, p);
          });
          this.button('配 置 技 能', -150, -290, 250, 52, function () {
            return _this8.loadout();
          });
          this.button('返 回 渡 口', 150, -290, 250, 52, function () {
            return _this8.menu();
          });
        };
        _proto.loadout = function loadout() {
          var _this9 = this;
          this.persist();
          this.page = 'loadout';
          this.clear();
          this.backdrop();
          this.label('配 招', 0, 290, 700, 65, 36);
          this.label('先选槽位，再选招式 · 键盘仍可使用已解锁招式', 0, 235, 1000, 36, 19);
          var names = {
            rain: '雨刃 · Q',
            heal: '回息 · E',
            nova: '墨潮 · F',
            frost: '霜域 · R',
            flame: '焰息 · G',
            storm: '天雷 · T'
          };
          var slots = this.profile.loadout || ['rain', 'heal', 'nova'];
          this.profile.loadout = slots;
          var _loop2 = function _loop2(i) {
            _this9.button((_this9.slot === i ? '◆ ' : '') + '槽位 ' + (i + 1) + ' · ' + names[slots[i]], -300 + i * 300, 170, 280, 54, function () {
              _this9.slot = i;
              _this9.loadout();
            });
          };
          for (var i = 0; i < 3; i++) {
            _loop2(i);
          }
          var icons = {
            rain: 'water',
            heal: 'focus',
            nova: 'ink',
            frost: 'water',
            flame: 'flame',
            storm: 'break'
          };
          ['rain', 'heal', 'nova', 'frost', 'flame', 'storm'].forEach(function (id, i) {
            var x = -475 + i * 190,
              card = _this9.paperPanel(x, -18, 176, 260);
            _this9.label(names[id], 0, 80, 152, 32, 20, card, ink);
            _this9.image('art/icons/skill_' + icons[id], 0, 23, 65, 65, card);
            _this9.label(id === 'nova' ? '永久修炼解锁' : id === 'frost' ? '本局境界 3 解锁' : id === 'flame' ? '本局境界 2 解锁' : id === 'storm' ? '本局境界 5 解锁' : '初始掌握', 0, -34, 150, 42, 14, card, ink);
            var assign = function assign() {
              var previous = slots.indexOf(id);
              if (previous >= 0) slots[previous] = slots[_this9.slot];
              slots[_this9.slot] = id;
              _this9.profile.loadout = slots;
              _this9.persist();
              _this9.loadout();
            };
            _this9.button('装入槽位 ' + (_this9.slot + 1), 0, -88, 150, 44, assign, card);
            card.on(Node.EventType.TOUCH_END, function (e) {
              e.propagationStopped = true;
              assign();
            });
          });
          this.button(this.profile.run ? '返回试炼' : '返回渡口', 0, -290, 280, 56, function () {
            return _this9.profile.run ? _this9.startRun(true) : _this9.menu();
          });
        };
        _proto.startRun = function startRun(resume, mode) {
          var _this10 = this;
          if (mode === void 0) {
            mode = 'explore';
          }
          this.model = new Model(this.profile, resume ? this.profile.run : undefined);
          delete this.profile.run;
          if (!resume) {
            var _this$profile$setting7;
            this.model.world.setMood(((_this$profile$setting7 = this.profile.settings) == null ? void 0 : _this$profile$setting7.mood) || 'wander');
            if (mode === 'ranked') {
              this.model.mode = 'ranked';
              this.model.rankId = Date.now() + '-' + Math.floor(Math.random() * 1e6);
              this.model.rankTarget = targetScore((this.profile.rank || freshRank()).rating);
              this.model.world.seed = 314159 + Math.floor(Date.now() / 86400000) % 1000;
            } else if (mode === 'expedition') this.model.startExpedition();
          }
          this.rival = this.model.mode === 'ranked' ? new RankedRival((this.profile.rank || freshRank()).rating, this.model.world.snapshot(), this.model.rivalSave) : null;
          this.rivalLabel = null;
          this.director = new AdaptiveDirector();
          this.pilot = new AutoPilot();
          this.humanUntil = 0;
          this.page = 'play';
          this.clear();
          if (this.music.clip && !this.muted) this.music.play();
          this.worldPainter = new WorldPainter(this.makeNode('Infinite world'));
          this.actors = this.makeNode('Actors');
          this.playerNode = this.makeNode('animated hero', this.actors);
          this.playerNode.addComponent(UITransform).setContentSize(176, 176);
          this.playerNode.addComponent(Sprite).sizeMode = Sprite.SizeMode.CUSTOM;
          this.heroFrameIndex = -1;
          this.gfx = this.makeNode('telegraphs').addComponent(Graphics);
          this.fxRoot = this.makeNode('VFX');
          this.weatherGfx = this.makeNode('Weather and light').addComponent(Graphics);
          this.panel(-430, 309, 370, 80);
          this.image('ui/premium/ice/badge_frame', -575, 303, 68, 68);
          this.image('art/hero_v2/idle_right', -575, 307, 70, 75);
          this.hud = this.label('', -420, 320, 280, 30, 18);
          this.label('生命 / 修为', -435, 270, 260, 20, 12);
          this.panel(0, 314, 320, 68);
          this.envLabel = this.label('', 0, 307, 320, 60, 17);
          this.button('配招', 390, 316, 110, 44, function () {
            _this10.persist();
            _this10.loadout();
          });
          this.button('保存', 500, 316, 100, 44, function () {
            _this10.persist();
            _this10.menu();
          });
          this.button('Ⅱ', 590, 316, 65, 44, function () {
            if (_this10.page === 'pause') _this10.resumeGame();else _this10.pauseGame('休息一下，再继续');
          });
          var autoButton = this.button(this.auto ? '自动 开' : '自动 关', -550, 228, 100, 38, function () {
            _this10.auto = !_this10.auto;
            autoButton.getComponentInChildren(Label).string = _this10.auto ? '自动 开' : '自动 关';
          });
          var mood = this.button('心境', -375, 228, 230, 38, function () {
            var _this10$rival;
            var list = ['wander', 'warm', 'rainy', 'frost'];
            var selected = list[(list.indexOf(_this10.model.world.mood) + 1) % 4];
            _this10.model.world.setMood(selected);
            (_this10$rival = _this10.rival) == null || _this10$rival.model.world.setMood(selected);
            _this10.applyMood(true);
            _this10.persist();
          });
          this.moodLabel = mood.getComponentInChildren(Label);
          var speedButton = this.button('速度 1×', -175, 228, 135, 38, function () {
            return _this10.changeSpeed();
          });
          this.speedLabel = speedButton.getComponentInChildren(Label);
          var aiButton = this.button('AI 接管 关', -15, 228, 155, 38, function () {
            var _this10$model;
            if (((_this10$model = _this10.model) == null ? void 0 : _this10$model.mode) !== 'explore') return;
            _this10.takeover = !_this10.takeover;
            _this10.persist();
          });
          this.aiLabel = aiButton.getComponentInChildren(Label);
          var adaptiveButton = this.button('自适应 开', 155, 228, 145, 38, function () {
            var _this10$model2;
            if (((_this10$model2 = _this10.model) == null ? void 0 : _this10$model2.mode) !== 'explore') return;
            _this10.adaptive = !_this10.adaptive;
            _this10.persist();
          });
          this.adaptiveLabel = adaptiveButton.getComponentInChildren(Label);
          this.directorLabel = this.label('', 10, 185, 560, 26, 14, this.sceneRoot, cyan);
          this.button('设置', 580, 253, 80, 34, function () {
            return _this10.options();
          });
          if (this.rival) {
            this.panel(470, 146, 300, 108);
            this.image('art/hero_v2/idle_right', 570, 150, 70, 90);
            this.rivalLabel = this.label('', 425, 149, 205, 85, 18);
          } else this.label('N', 550, 207, 40, 22, 12);
          this.bountyLabel = this.label('', -80, -225, 520, 34, 18, this.sceneRoot, cyan);
          this.panel(-80, -268, 470, 30);
          this.info = this.label('', -80, -268, 450, 28, 18);
          var pad = this.makeNode('movement pad');
          pad.setPosition(-450, -215);
          pad.addComponent(UITransform).setContentSize(220, 220);
          var ring = pad.addComponent(Graphics);
          ring.strokeColor = this.palette.accent;
          ring.lineWidth = 2;
          ring.circle(0, 0, 72);
          ring.stroke();
          ring.fillColor = new Color(8, 24, 30, 100);
          ring.circle(0, 0, 70);
          ring.fill();
          pad.on(Node.EventType.TOUCH_START, function (e) {
            if (_this10.page !== 'play') return;
            e.propagationStopped = true;
            if (_this10.stickId !== null && _this10.stickId !== e.getID()) return;
            _this10.stickId = e.getID();
            _this10.origin = {
              x: -450,
              y: -215
            };
            _this10.touchMove(e);
          });
          pad.on(Node.EventType.TOUCH_MOVE, function (e) {
            return _this10.touchMove(e);
          });
          pad.on(Node.EventType.TOUCH_END, function (e) {
            return _this10.touchEnd(e);
          });
          pad.on(Node.EventType.TOUCH_CANCEL, function (e) {
            return _this10.touchCancel(e);
          });
          this.rings.push({
            g: ring,
            r: 72,
            soft: true
          });
          this.controlRing(ring, 72, true);
          this.stickThumb = this.image('ui/controls/button_round_border', 0, 0, 52, 52, pad);
          this.label('拖动摇杆移动', -450, -306, 210, 30, 18);
          var selected = this.profile.loadout || ['rain', 'heal', 'nova'];
          var all = {
            light: {
              title: '轻击',
              icon: 'light',
              key: 'J'
            },
            heavy: {
              title: '蓄力',
              icon: 'heavy',
              key: 'K'
            },
            dodge: {
              title: '闪避',
              icon: 'dodge',
              key: 'L'
            },
            rain: {
              title: '雨刃',
              icon: 'water',
              key: 'Q'
            },
            heal: {
              title: '回息',
              icon: 'focus',
              key: 'E'
            },
            nova: {
              title: '墨潮',
              icon: 'ink',
              key: 'F'
            },
            frost: {
              title: '霜域',
              icon: 'water',
              key: 'R'
            },
            flame: {
              title: '焰息',
              icon: 'flame',
              key: 'G'
            },
            storm: {
              title: '天雷',
              icon: 'break',
              key: 'T'
            }
          };
          var entries = [['light', 520, -257, 104], ['heavy', 405, -257, 90], ['dodge', 520, -137, 78], [selected[0], 300, -153, 78], [selected[1], 300, -263, 78], [selected[2], 405, -139, 78]];
          var _loop3 = function _loop3() {
            var _entries$_i = _entries[_i2],
              id = _entries$_i[0],
              x = _entries$_i[1],
              y = _entries$_i[2],
              size = _entries$_i[3];
            var def = all[id];
            var n = _this10.makeNode('skill ' + id);
            n.setPosition(x, y);
            n.addComponent(UITransform).setContentSize(size, size);
            var control = n.addComponent(Graphics);
            _this10.rings.push({
              g: control,
              r: size / 2,
              soft: false
            });
            _this10.controlRing(control, size / 2);
            _this10.image('art/icons/skill_' + def.icon, 0, 0, size * .66, size * .66, n);
            _this10.label(def.title, 0, -size / 2 - 12, size + 20, 24, 16, n);
            _this10.label(def.key, size / 2 - 9, size / 2 - 8, 20, 20, 11, n, gold);
            var status = _this10.label('', x, y, size - 8, 40, 24, _this10.sceneRoot, gold);
            _this10.skillStatuses.set(id, status);
            _this10.buttons.set(id, status);
            _this10.skillPositions.set(id, {
              x: x,
              y: y,
              r: size / 2
            });
            n.on(Node.EventType.TOUCH_START, function (e) {
              e.propagationStopped = true;
              if (id === 'heavy') {
                var _this10$model3;
                _this10.humanUntil = _this10.sessionClock + 2;
                if (_this10.chargeTouch === null && (_this10$model3 = _this10.model) != null && _this10$model3.chargeBegin()) _this10.chargeTouch = e.getID();
              } else _this10.skill(id);
            });
            n.on(Node.EventType.TOUCH_END, function (e) {
              e.propagationStopped = true;
              if (id === 'heavy' && _this10.chargeTouch === e.getID()) {
                var _this10$model4;
                _this10.chargeTouch = null;
                (_this10$model4 = _this10.model) == null || _this10$model4.chargeRelease();
              }
            });
            n.on(Node.EventType.TOUCH_CANCEL, function (e) {
              if (id === 'heavy' && _this10.chargeTouch === e.getID()) {
                var _this10$model5;
                _this10.chargeTouch = null;
                (_this10$model5 = _this10.model) == null || _this10$model5.cancelCharge();
              }
            });
          };
          for (var _i2 = 0, _entries = entries; _i2 < _entries.length; _i2++) {
            _loop3();
          }
          var _loop4 = function _loop4(i) {
            _this10.growthWidgets.push(_this10.button(i === 1 ? '锋芒 +2' : i === 2 ? '生息 +15' : '雨刃精进', -230 + (i - 1) * 155, -317, 145, 40, function () {
              var _this10$model6;
              return (_this10$model6 = _this10.model) == null ? void 0 : _this10$model6.spend(i);
            }));
          };
          for (var i = 1; i <= 3; i++) {
            _loop4(i);
          }
          this.meters = this.makeNode('HUD meters').addComponent(Graphics);
          for (var _iterator2 = _createForOfIteratorHelperLoose(this.skillStatuses.values()), _step2; !(_step2 = _iterator2()).done;) {
            var status = _step2.value;
            status.node.setSiblingIndex(this.sceneRoot.children.length - 1);
          }
          this.saveClock = 0;
          this.applyMood(true);
          this.persist();
          if (this.webOverlay) {
            var worldNames = ['Infinite world', 'Actors', 'telegraphs', 'VFX', 'Weather and light'];
            for (var _iterator3 = _createForOfIteratorHelperLoose(this.sceneRoot.children), _step3; !(_step3 = _iterator3()).done;) {
              var n = _step3.value;
              if (!worldNames.includes(n.name)) n.active = false;
            }
          }
        };
        _proto.sendWebState = function sendWebState() {
          var _this$profile$setting8, _this$profile$rank, _this$rival2;
          if (!this.webOverlay) return;
          var m = this.model;
          var mood = (m == null ? void 0 : m.world.mood) || ((_this$profile$setting8 = this.profile.settings) == null ? void 0 : _this$profile$setting8.mood) || 'wander';
          var p = this.palette;
          var ranked = (m == null ? void 0 : m.mode) === 'ranked';
          var lastRank = ranked ? (_this$profile$rank = this.profile.rank) == null ? void 0 : _this$profile$rank.history[0] : undefined;
          var route = m == null ? void 0 : m.route;
          var record = this.profile.expedition;
          var routeWon = (route == null ? void 0 : route.phase) === 'complete';
          var resultCopy = route ? "\u5B8C\u6210 " + route.cleared + "/3 \u6BB5 \xB7 " + Math.ceil(m.elapsed) + " \u79D2" + (routeWon ? ' · 通关奖励 36 修炼点' : '') : lastRank ? "\u6211 " + lastRank.score + " : AI " + lastRank.target + " \xB7 \u6BB5\u4F4D\u5206 " + (lastRank.delta > 0 ? '+' : '') + lastRank.delta : "\u51FB\u7834 " + ((m == null ? void 0 : m.kills) || 0) + " \xB7 \u4FEE\u70BC\u70B9 " + this.profile.coins + " \u5DF2\u4FDD\u7559";
          var resultTitle = route ? routeWon ? '墨痕已镇封' : '远征结束' : ranked && lastRank != null && lastRank.won ? '论剑获胜' : (m == null ? void 0 : m.status) === 'won' ? '试炼完成' : '本局已结束';
          document.dispatchEvent(new CustomEvent('tingyu-state', {
            detail: {
              phase: this.page === 'play' && route != null && route.waiting ? 'route-reward' : this.page,
              coins: this.profile.coins,
              resultTitle: resultTitle,
              resultCopy: resultCopy,
              hasModel: !!m,
              hasRun: !!this.profile.run,
              hp: (m == null ? void 0 : m.player.hp) || 0,
              maxHp: (m == null ? void 0 : m.maxHp) || 100,
              level: (m == null ? void 0 : m.level) || 1,
              wave: (m == null ? void 0 : m.wave) || 1,
              xp: (m == null ? void 0 : m.xp) || 0,
              xpNeed: m ? 4 + m.level : 5,
              combo: (m == null ? void 0 : m.combo) || 0,
              hasteActive: m ? m.hasteUntil > m.elapsed : false,
              shrineInfo: m != null && m.shrine ? m.shrine.kind === 'heal' ? '净墨灵泉（回血）· 靠近或重击' : m.shrine.kind === 'haste' ? '墨韵灵泉（迅捷）· 靠近或重击' : '破阵灵泉（清波）· 靠近或重击' : '',
              rankSummary: rankName((this.profile.rank || freshRank()).rating) + " \xB7 \u80DC " + this.profile.wins + " \u573A \xB7 \u51FB\u7834 " + this.profile.kills,
              kills: (m == null ? void 0 : m.kills) || 0,
              x: (m == null ? void 0 : m.player.x) || 0,
              y: (m == null ? void 0 : m.player.y) || 0,
              points: (m == null ? void 0 : m.points) || 0,
              speed: this.speed,
              takeover: this.takeover,
              adaptive: this.adaptive,
              auto: this.auto,
              ranked: ranked,
              member: (this.profile.memberUntil || 0) > Date.now(),
              moodName: moodNames[mood],
              weather: m ? weatherNames[m.world.weather] : '',
              accent: "rgb(" + p.accent.r + "," + p.accent.g + "," + p.accent.b + ")",
              panel: "rgba(" + p.back.r + "," + p.back.g + "," + p.back.b + ",.96)",
              skills: this.profile.loadout || ['rain', 'heal', 'nova'],
              cd: m ? _extends({}, m.cd) : {},
              charging: !!(m != null && m.player.charging),
              charge: Math.min(1, ((m == null ? void 0 : m.player.charge) || 0) / 1.1),
              locked: {
                nova: !this.profile.nodes.nova,
                flame: !m || m.level < 2,
                frost: !m || m.level < 3,
                storm: !m || m.level < 5
              },
              rankInfo: ranked && m ? "\u6392\u4F4D\u5269\u4F59 " + Math.max(0, Math.ceil(90 - m.elapsed)) + "s \xB7 \u6211 " + trialScore(m.kills, m.wave, m.elapsed, m.player.hp / m.maxHp) + " : AI " + (((_this$rival2 = this.rival) == null ? void 0 : _this$rival2.score) || 0) : '',
              expedition: !!route,
              routeInfo: route && m ? route.chapter + "/3 " + route.marker.name + " \xB7 " + route.instruction(m.player) : '',
              routeChoices: (route == null ? void 0 : route.choices.map(function (id) {
                return _extends({
                  id: id
                }, RELICS[id]);
              })) || [],
              routeRelics: (route == null ? void 0 : route.relics.map(function (id) {
                return RELICS[id].name;
              })) || [],
              routeRelicDetails: (route == null ? void 0 : route.relics.map(function (id) {
                return RELICS[id].name + "(" + RELICS[id].description + ")";
              })) || [],
              routeRecord: this.expeditionSummary() + " \xB7 " + (record != null && record.bestTime ? '最快 ' + record.bestTime + ' 秒' : '暂无通关时间')
            }
          }));
        };
        _proto.applyMood = function applyMood(force) {
          var _this$model7,
            _this$profile$setting9,
            _this$model8,
            _this11 = this;
          if (force === void 0) {
            force = false;
          }
          var next = themeFor(((_this$model7 = this.model) == null ? void 0 : _this$model7.world.mood) || ((_this$profile$setting9 = this.profile.settings) == null ? void 0 : _this$profile$setting9.mood) || 'wander', ((_this$model8 = this.model) == null ? void 0 : _this$model8.world.weather) || 'sun');
          if (!force && next.id === this.themeKey) return;
          this.palette = next;
          this.themeKey = next.id;
          this.surfaces = this.surfaces.filter(function (v) {
            return v.g.isValid;
          });
          this.themedText = this.themedText.filter(function (l) {
            return l.isValid;
          });
          this.themedAccents = this.themedAccents.filter(function (l) {
            return l.isValid;
          });
          for (var _iterator4 = _createForOfIteratorHelperLoose(this.surfaces), _step4; !(_step4 = _iterator4()).done;) {
            var v = _step4.value;
            if (v.g.isValid) this.surface(v.g, v.w, v.h, v.r);
          }
          for (var _iterator5 = _createForOfIteratorHelperLoose(this.rings), _step5; !(_step5 = _iterator5()).done;) {
            var r = _step5.value;
            if (r.g.isValid) this.controlRing(r.g, r.r, r.soft);
          }
          for (var _iterator6 = _createForOfIteratorHelperLoose(this.themedText), _step6; !(_step6 = _iterator6()).done;) {
            var l = _step6.value;
            if (l.isValid) l.color = next.text;
          }
          for (var _iterator7 = _createForOfIteratorHelperLoose(this.themedAccents), _step7; !(_step7 = _iterator7()).done;) {
            var _l = _step7.value;
            if (_l.isValid) _l.color = next.accent;
          }
          var visit = function visit(n) {
            if (n.getComponent(Sprite) && n.name.startsWith('ui/premium/')) {
              var path = n.name.replace(/premium\/(rain|ice|ink|firefly)\//, 'premium/' + next.skin + '/');
              if (path !== n.name) _this11.paint(n, path);
            }
            for (var _iterator8 = _createForOfIteratorHelperLoose(n.children), _step8; !(_step8 = _iterator8()).done;) {
              var c = _step8.value;
              visit(c);
            }
          };
          visit(this.sceneRoot);
        };
        _proto.pauseGame = function pauseGame(reason) {
          var _this12 = this;
          if (this.page !== 'play' || !this.model) return;
          this.page = 'pause';
          this.keys.clear();
          this.stick = {
            x: 0,
            y: 0
          };
          this.stickId = null;
          this.chargeTouch = null;
          this.model.cancelCharge();
          this.persist();
          this.music.pause();
          var layer = this.makeNode('Pause overlay');
          this.pauseLayer = layer;
          layer.active = !this.webOverlay;
          layer.addComponent(UITransform).setContentSize(1280, 720);
          layer.addComponent(BlockInputEvents);
          var shade = layer.addComponent(Graphics);
          shade.fillColor = new Color(5, 14, 24, 170);
          shade.rect(-640, -360, 1280, 720);
          shade.fill();
          this.panel(0, 0, 550, 325, layer);
          this.label('试 炼 暂 停', 0, 99, 500, 55, 34, layer);
          this.label(reason, 0, 40, 500, 35, 20, layer);
          this.button('继 续 试 炼', 0, -38, 340, 62, function () {
            return _this12.resumeGame();
          }, layer);
          this.button('保存并返回渡口', 0, -115, 340, 48, function () {
            _this12.persist();
            _this12.menu();
          }, layer);
        };
        _proto.resumeGame = function resumeGame() {
          var _this$pauseLayer;
          if (this.page !== 'pause') return;
          (_this$pauseLayer = this.pauseLayer) == null || _this$pauseLayer.destroy();
          this.pauseLayer = null;
          this.webStick = {
            x: 0,
            y: 0
          };
          this.page = 'play';
          this.keys.clear();
          this.stick = {
            x: 0,
            y: 0
          };
          this.stickId = null;
          this.chargeTouch = null;
          this.humanUntil = this.sessionClock + 1;
          if (!this.muted && this.music.clip) this.music.play();
        };
        _proto.changeSpeed = function changeSpeed() {
          if (this.speed === 3 && (this.profile.memberUntil || 0) <= Date.now()) {
            this.membership();
            return;
          }
          this.speed = this.speed === 4 ? 1 : this.speed + 1;
          this.persist();
        };
        _proto.options = function options() {
          var _this13 = this;
          this.persist();
          this.page = 'options';
          this.clear();
          this.backdrop();
          this.label('试 炼 设 置', 0, 275, 800, 60, 36);
          this.label('触屏：左下摇杆拖动移动 · 右下长按蓄力 · 切回后台后点击继续', 0, 195, 1100, 45, 21);
          this.button(this.muted ? '声音：已关闭' : '声音：已开启', -220, 95, 360, 62, function () {
            _this13.muted = !_this13.muted;
            if (_this13.muted) _this13.music.pause();
            _this13.options();
          });
          this.button('会员与 4 倍速', 220, 95, 360, 62, function () {
            return _this13.membership();
          });
          this.button(this.adaptive ? '自适应：开启' : '自适应：关闭', -220, -5, 360, 62, function () {
            _this13.adaptive = !_this13.adaptive;
            _this13.options();
          });
          this.button(this.takeover ? 'AI 接管：开启' : 'AI 接管：关闭', 220, -5, 360, 62, function () {
            _this13.takeover = !_this13.takeover;
            _this13.options();
          });
          this.label('AI 为本地决策算法：走位、避险、回息、施法和加点；手动操作优先。', 0, -105, 1100, 45, 19);
          this.button('AI 排位', -220, -195, 360, 60, function () {
            return _this13.ranked();
          });
          this.button('返回试炼 / 渡口', 220, -195, 360, 60, function () {
            return _this13.profile.run ? _this13.startRun(true) : _this13.menu();
          });
        };
        _proto.membership = function membership() {
          var _this14 = this;
          this.persist();
          this.page = 'membership';
          this.clear();
          this.backdrop();
          this.label('游 侠 会 员 · 体 验', 0, 273, 1000, 65, 36);
          this.panel(0, -5, 840, 390);
          var active = (this.profile.memberUntil || 0) > Date.now();
          this.label(active ? '体验会员生效中' : '4 倍速 · 会员功能', 0, 137, 750, 50, 28, this.sceneRoot, gold);
          this.label('普通试炼支持 1× / 2× / 3×，会员可使用 4×。', 0, 73, 780, 45, 23);
          this.label('当前是本机免费体验，不收款，不代表正式付费会员。', 0, 12, 780, 45, 20);
          this.label(active ? '剩余体验约 ' + Math.ceil(((this.profile.memberUntil || 0) - Date.now()) / 3600000) + ' 小时' : '正式购买需要接入账号及会员服务。', 0, -43, 780, 40, 19);
          this.button(active ? '使用 4 倍速' : '开启 24 小时体验（免费）', 0, -115, 440, 62, function () {
            if (!active) _this14.profile.memberUntil = Date.now() + 86400000;
            _this14.speed = 4;
            _this14.persist();
            _this14.profile.run ? _this14.startRun(true) : _this14.menu();
          });
          this.button('返回 · 保持当前速度', 0, -280, 400, 54, function () {
            return _this14.profile.run ? _this14.startRun(true) : _this14.menu();
          });
        };
        _proto.ranked = function ranked() {
          var _this15 = this;
          this.persist();
          this.page = 'ranked';
          this.clear();
          this.backdrop();
          var rank = this.profile.rank || freshRank();
          this.label('论 剑 · AI 排 位', 0, 282, 1000, 65, 36);
          this.label('本机段位 · 系统对手挑战，未连接真人排行榜', 0, 224, 1100, 38, 20);
          this.panel(-260, -8, 460, 355);
          this.label(rankName(rank.rating) + ' · ' + rank.rating + ' 分', -260, 119, 430, 60, 32, this.sceneRoot, gold);
          this.label('已战 ' + rank.matches + ' 场 · 胜 ' + rank.wins + ' 场', -260, 40, 420, 40, 21);
          this.label('最高试炼分 ' + rank.best, -260, -16, 420, 40, 21);
          this.label('90 秒同种子影子对局\n击杀 / 潮数 / 生存计分 · 比 AI 得分', -260, -97, 425, 75, 19);
          this.panel(260, -8, 460, 355);
          this.label('最近战绩', 260, 124, 420, 45, 26);
          var history = rank.history.slice(0, 4);
          if (!history.length) this.label('尚未出战，先来一场', 260, 16, 420, 55, 22);
          history.forEach(function (r, i) {
            return _this15.label((r.won ? '胜' : '负') + '  ' + r.score + ' 分 · ' + (r.delta > 0 ? '+' : '') + r.delta, 260, 59 - i * 53, 420, 40, 21);
          });
          this.label('开始排位将替换当前未结束的试炼；保留永久修炼。', 0, -225, 1100, 35, 17);
          this.button('开始 AI 排位', -220, -290, 350, 60, function () {
            return _this15.startRun(false, 'ranked');
          });
          this.button('返回', 220, -290, 350, 60, function () {
            return _this15.profile.run ? _this15.startRun(true) : _this15.menu();
          });
        };
        _proto.skill = function skill(id) {
          if (!this.model || this.page !== 'play') return;
          this.humanUntil = this.sessionClock + 2;
          if (id === 'dodge') this.model.dodge(this.move);else this.model.attack(id);
        };
        _proto.keyDown = function keyDown(e) {
          var _map, _this$model10;
          this.keys.add(e.keyCode);
          if (e.keyCode === KeyCode.ESCAPE && this.model && (this.page === 'play' || this.page === 'pause')) {
            if (this.page === 'pause') this.resumeGame();else this.pauseGame('已暂停');
          }
          if (this.page !== 'play') return;
          var map = (_map = {}, _map[KeyCode.KEY_J] = 'light', _map[KeyCode.KEY_Q] = 'rain', _map[KeyCode.KEY_E] = 'heal', _map[KeyCode.KEY_F] = 'nova', _map[KeyCode.KEY_L] = 'dodge', _map[KeyCode.KEY_R] = 'frost', _map[KeyCode.KEY_G] = 'flame', _map[KeyCode.KEY_T] = 'storm', _map);
          var id = map[e.keyCode];
          if (id) this.skill(id);
          if (e.keyCode === KeyCode.KEY_K) {
            var _this$model9;
            this.humanUntil = this.sessionClock + 2;
            (_this$model9 = this.model) == null || _this$model9.chargeBegin();
          }
          if (e.keyCode >= KeyCode.DIGIT_1 && e.keyCode <= KeyCode.DIGIT_3) (_this$model10 = this.model) == null || _this$model10.spend(e.keyCode - KeyCode.DIGIT_1 + 1);
        };
        _proto.keyUp = function keyUp(e) {
          var _this$model11;
          this.keys["delete"](e.keyCode);
          if (e.keyCode === KeyCode.KEY_K && this.page === 'play') (_this$model11 = this.model) == null || _this$model11.chargeRelease();
        };
        _proto.local = function local(e) {
          var p = e.getUILocation();
          var q = this.root.getComponent(UITransform).convertToNodeSpaceAR(new Vec3(p.x, p.y));
          return {
            x: q.x,
            y: q.y
          };
        };
        _proto.touchStart = function touchStart(e) {
          if (this.webOverlay) return;
          if (this.page !== 'play' || this.stickId !== null) return;
          var p = this.local(e);
          if (p.x < -250 && p.y < 100) {
            this.stickId = e.getID();
            this.origin = p;
          }
        };
        _proto.touchMove = function touchMove(e) {
          if (this.webOverlay) return;
          if (e.getID() !== this.stickId || this.page !== 'play') return;
          var p = this.local(e);
          var x = (p.x - this.origin.x) / 65,
            y = (p.y - this.origin.y) / 65;
          this.stick = Math.hypot(x, y) < .1 ? {
            x: 0,
            y: 0
          } : {
            x: x,
            y: y
          };
          this.humanUntil = this.sessionClock + 2;
        };
        _proto.touchEnd = function touchEnd(e) {
          if (e.getID() === this.chargeTouch) {
            var _this$model12;
            this.chargeTouch = null;
            (_this$model12 = this.model) == null || _this$model12.chargeRelease();
          }
          if (e.getID() === this.stickId) {
            this.stickId = null;
            this.stick = {
              x: 0,
              y: 0
            };
          }
        };
        _proto.touchCancel = function touchCancel(e) {
          if (e.getID() === this.stickId) {
            this.stickId = null;
            this.stick = {
              x: 0,
              y: 0
            };
          }
          if (e.getID() === this.chargeTouch) {
            var _this$model13;
            this.chargeTouch = null;
            (_this$model13 = this.model) == null || _this$model13.cancelCharge();
          }
        };
        _proto.update = function update(dt) {
          var _m$route2,
            _m$route3,
            _this$rival3,
            _this$rival4,
            _this$worldPainter2,
            _this16 = this;
          this.webClock += dt;
          if (this.webOverlay && this.webClock > .08) {
            this.webClock = 0;
            this.sendWebState();
          }
          this.sessionClock += dt;
          var m = this.model;
          if (!m) return;
          if (this.page === 'pause') {
            this.info.string = '已暂停 · 点击暂停或 Esc 继续 · ' + this.saveMessage;
            return;
          }
          if (this.page !== 'play') return;
          this.move = {
            x: this.webStick.x + this.stick.x + (this.keys.has(KeyCode.KEY_D) || this.keys.has(KeyCode.ARROW_RIGHT) ? 1 : 0) - (this.keys.has(KeyCode.KEY_A) || this.keys.has(KeyCode.ARROW_LEFT) ? 1 : 0),
            y: this.webStick.y + this.stick.y + (this.keys.has(KeyCode.KEY_W) || this.keys.has(KeyCode.ARROW_UP) ? 1 : 0) - (this.keys.has(KeyCode.KEY_S) || this.keys.has(KeyCode.ARROW_DOWN) ? 1 : 0)
          };
          if (Math.hypot(this.move.x, this.move.y) > .1) this.humanUntil = this.sessionClock + 2;
          var member = (this.profile.memberUntil || 0) > Date.now();
          if (this.speed === 4 && !member) this.speed = 3;
          var controlled = this.takeover && m.mode === 'explore' && this.sessionClock > this.humanUntil;
          var wasWaiting = (_m$route2 = m.route) == null ? void 0 : _m$route2.waiting;
          this.move = advance(m, dt, this.speed, this.move, this.auto, controlled ? this.pilot : null, this.director, this.adaptive && m.mode === 'explore');
          if ((_m$route3 = m.route) != null && _m$route3.waiting && !wasWaiting) {
            this.resetGesture();
            this.persist();
          }
          this.showRouteReward(m);
          (_this$rival3 = this.rival) == null || _this$rival3.step(dt, this.speed);
          if (this.rivalLabel && this.rival) this.rivalLabel.string = 'AI · ' + rankName((this.profile.rank || freshRank()).rating) + '影\n击破 ' + this.rival.model.kills + ' · 境界 ' + this.rival.model.level + '\n' + this.rival.score + ' 分';
          this.applyMood();
          this.speedLabel.string = '速度 ' + this.speed + '×';
          this.aiLabel.string = m.mode === 'ranked' ? '排位 · 手动' : this.takeover ? controlled ? 'AI 接管中' : '手动优先' : 'AI 接管 关';
          this.adaptiveLabel.string = m.mode === 'ranked' ? '排位 · 固定' : this.adaptive ? '自适应 开' : '自适应 关';
          this.directorLabel.string = m.mode === 'ranked' ? 'AI 排位 · ' + Math.max(0, Math.ceil(90 - m.elapsed)) + 's · 我 ' + trialScore(m.kills, m.wave, m.elapsed, m.player.hp / m.maxHp) + ' : AI ' + (((_this$rival4 = this.rival) == null ? void 0 : _this$rival4.score) || 0) + ' 分' : '自适应' + (this.adaptive ? ' · ' + this.director.reason : ' 关闭') + ' · ' + this.palette.name + '主题';
          if (m.route) {
            this.aiLabel.string = '远征 · 手动';
            this.adaptiveLabel.string = '远征 · 固定';
          }
          if (m.route) this.directorLabel.string = m.route.chapter + "/3 " + m.route.marker.name + " \xB7 " + m.route.instruction(m.player);
          this.saveClock += dt;
          if (this.saveClock > 3) {
            this.saveClock = 0;
            this.persist();
          }
          this.bountyLabel.string = '悬赏 ' + m.kills % 8 + ' / 8 · 奖励 8 修炼 + 1 领悟' + (m.combo > 1 ? '  |  ' + m.combo + ' 连斩' : '');
          this.hud.string = '行者 · 境界 ' + m.level + '    ' + Math.ceil(m.player.hp) + ' / ' + m.maxHp;
          this.envLabel.string = '第 ' + m.wave + ' 潮 · ' + weatherNames[m.world.weather] + ' · ' + m.world.phase + '\n' + Math.floor(m.world.hour).toString().padStart(2, '0') + ':' + Math.floor(m.world.hour % 1 * 60).toString().padStart(2, '0') + '  ' + (m.world.sample(m.player.x, m.player.y).biome === 'snow' ? '雪原' : m.world.sample(m.player.x, m.player.y).biome === 'dry' ? '旱野' : '青野') + '  下一变化 ' + Math.ceil(m.world.nextWeather) + 's';
          this.moodLabel.string = '心境：' + moodNames[m.world.mood];
          this.info.string = m.status === 'playing' ? '击破 ' + m.kills + ' · 修炼 ' + this.profile.coins + ' · 领悟 ' + m.points + (m.points ? '（1攻 / 2生 / 3雨刃）' : '') + (m.rest > 0 ? ' · 下一波即将到来' : '') : '试炼结束';
          this.screenShake = Math.max(0, this.screenShake - dt * 28);
          var shakeX = this.screenShake > 0 ? Math.sin(this.sessionClock * 83) * this.screenShake : 0;
          var shakeY = this.screenShake > 0 ? Math.cos(this.sessionClock * 97) * this.screenShake * .7 : 0;
          this.actors.setPosition(-m.player.x + shakeX, -m.player.y + shakeY);
          this.gfx.node.setPosition(-m.player.x + shakeX, -m.player.y + shakeY);
          this.fxRoot.setPosition(-m.player.x + shakeX, -m.player.y + shakeY);
          (_this$worldPainter2 = this.worldPainter) == null || _this$worldPainter2.update(m.world, m.player.x, m.player.y);
          this.drawWeather(m, dt * this.speed);
          var atkLean = m.poseTimer > 0 ? m.attackPose === 'light1' ? -6 * m.player.facing : m.attackPose === 'light2' ? 9 * m.player.facing : m.attackPose === 'heavy' ? 11 * m.player.facing : m.attackPose === 'dodge' ? -12 * m.player.facing : 5 * m.player.facing : 0;
          var atkScale = m.poseTimer > 0 && m.attackPose === 'light2' ? 1.07 : m.poseTimer > 0 && m.attackPose === 'heavy' ? 1.09 : 1;
          this.playerNode.setPosition(m.player.x, m.player.y + 77);
          this.playerNode.setScale(m.player.facing * atkScale, atkScale, 1);
          this.playerNode.angle = m.player.charging ? m.player.facing * (8 + m.player.charge * 8) : atkLean;
          if (m.attackPose === 'dodge' && m.poseTimer > .24 && (!this.dashGhosts.length || Math.hypot(this.dashGhosts[this.dashGhosts.length - 1].x - m.player.x, this.dashGhosts[this.dashGhosts.length - 1].y - m.player.y) > 24)) {
            this.dashGhosts.push({
              x: m.player.x,
              y: m.player.y,
              life: .26
            });
          }
          for (var _iterator9 = _createForOfIteratorHelperLoose(this.dashGhosts), _step9; !(_step9 = _iterator9()).done;) {
            var dg = _step9.value;
            dg.life -= dt;
          }
          this.dashGhosts = this.dashGhosts.filter(function (dg) {
            return dg.life > 0;
          });
          this.animationClock += dt * this.speed;
          var frame = 7;
          if (m.player.charging) frame = 8;else if (m.poseTimer > 0) {
            if (m.attackPose === 'dodge') frame = 11;else if (m.attackPose === 'heavy') {
              var t = 1 - m.poseTimer / .42;
              frame = t < .2 ? 8 : t < .7 ? 9 : 10;
            } else if (m.attackPose === 'light1') {
              frame = 5 + Math.min(2, Math.floor((1 - m.poseTimer / .28) * 3));
            } else if (m.attackPose === 'light2') {
              var _t = 1 - m.poseTimer / .28;
              frame = _t < .25 ? 8 : _t < .65 ? 9 : 10;
            } else frame = 4 + Math.min(3, Math.floor((1 - m.poseTimer / .28) * 4));
          } else if (Math.hypot(this.move.x, this.move.y) > .1) frame = Math.floor(this.animationClock * 9) % 4;
          if (this.heroFrames.length === 12 && frame !== this.heroFrameIndex) {
            this.playerNode.getComponent(Sprite).spriteFrame = this.heroFrames[frame];
            this.heroFrameIndex = frame;
          }
          var opacity = this.playerNode.getComponent(UIOpacity);
          if (!opacity) opacity = this.playerNode.addComponent(UIOpacity);
          opacity.opacity = m.player.invuln > 0 ? 190 + 65 * Math.abs(Math.sin(m.elapsed * 16)) : 255;
          for (var _iterator10 = _createForOfIteratorHelperLoose(m.enemies), _step10; !(_step10 = _iterator10()).done;) {
            var e = _step10.value;
            var n = this.views.get(e.id);
            if (!n) {
              n = this.image('art/characters/' + ['paperling', 'bellshade', 'stoneback', 'paperling', 'bellshade', 'stoneback'][e.kind] + '/portrait', e.x, e.y + 30, e.kind === 2 || e.kind === 5 ? 112 : 85, e.kind === 2 || e.kind === 5 ? 120 : 100, this.actors);
              this.label(e.routeGuard ? '鎏墨巡卫' : ['纸灵', '铃影', '石背', '焰魇', '霜铃', '雷傀'][e.kind], 0, 72, 130, 24, 15, n);
              this.views.set(e.id, n);
            }
            n.setPosition(e.x, e.y + 30);
            if (e.routeGuard && e.hp <= e.max / 2 && !this.enragedGuards.has(e.id)) {
              this.enragedGuards.add(e.id);
              var tag = n.getComponentInChildren(Label);
              if (tag) {
                tag.string = '鎏墨巡卫 · 狂暴';
                tag.color = red;
              }
              m.effects.push({
                x: e.x,
                y: e.y + 25,
                kind: 'danger',
                radius: 95,
                life: .75,
                max: .75,
                text: '巡卫狂暴！'
              });
            }
            var sprite = n.getComponent(Sprite);
            sprite.color = e.flash > 0 ? new Color(255, 188, 174) : (e.frozenUntil || 0) > m.elapsed ? new Color(135, 219, 255) : e.routeGuard && e.hp <= e.max / 2 ? new Color(255, 155, 130) : e.kind === 3 ? new Color(255, 160, 108) : e.kind === 4 ? new Color(147, 213, 255) : e.kind === 5 ? new Color(200, 159, 245) : Color.WHITE;
            n.angle = e.state === 'windup' ? Math.sin(m.elapsed * 30) * 4 : 0;
          }
          var ids = new Set(m.enemies.map(function (e) {
            return e.id;
          }));
          for (var _iterator11 = _createForOfIteratorHelperLoose(this.views), _step11; !(_step11 = _iterator11()).done;) {
            var _step11$value = _step11.value,
              id = _step11$value[0],
              _n = _step11$value[1];
            if (!ids.has(id)) {
              _n.destroy();
              this.views["delete"](id);
            }
          }
          var footY = function footY(n) {
            return n.position.y - (n === _this16.playerNode ? 77 : 30);
          };
          var ordered = this.actors.children.slice().sort(function (a, b) {
            return footY(b) - footY(a);
          });
          var orderChanged = ordered.some(function (n, i) {
            return _this16.actors.children[i] !== n;
          });
          if (orderChanged) ordered.forEach(function (n, i) {
            return n.setSiblingIndex(i);
          });
          this.draw(m);
          this.renderFX(m);
          for (var _iterator12 = _createForOfIteratorHelperLoose(this.buttons), _step12; !(_step12 = _iterator12()).done;) {
            var _step12$value = _step12.value,
              _id = _step12$value[0],
              l = _step12$value[1];
            var key = _id;
            var locked = _id === 'nova' && !this.profile.nodes.nova || _id === 'frost' && m.level < 3 || _id === 'flame' && m.level < 2 || _id === 'storm' && m.level < 5;
            l.string = locked ? '锁' : _id === 'heavy' && m.player.charging ? Math.floor(Math.min(1, m.player.charge / 1.1) * 100) + '%' : m.cd[key] > 0 ? m.cd[key].toFixed(1) : '';
          }
          for (var _iterator13 = _createForOfIteratorHelperLoose(this.growthWidgets), _step13; !(_step13 = _iterator13()).done;) {
            var _n2 = _step13.value;
            _n2.active = m.points > 0 && !this.webOverlay;
          }
          if (this.stickThumb) {
            var len = Math.hypot(this.stick.x, this.stick.y) || 1;
            this.stickThumb.setPosition(this.stick.x / Math.max(1, len) * 38, this.stick.y / Math.max(1, len) * 38);
          }
          this.drawMeters(m);
          if (m.status !== 'playing') {
            var rankMessage = '',
              rankWon = false;
            if (m.mode === 'ranked') {
              var _this$rival5, _this$rival6, _this$rival7;
              var score = trialScore(m.kills, m.wave, m.elapsed, m.player.hp / m.maxHp);
              var record = settleRank(this.profile, m.rankId, score, ((_this$rival5 = this.rival) == null ? void 0 : _this$rival5.score) || m.rankTarget, m.status === 'won' && score >= (((_this$rival6 = this.rival) == null ? void 0 : _this$rival6.score) || m.rankTarget));
              rankWon = record.won;
              rankMessage = 'AI 排位 ' + score + ' : ' + (((_this$rival7 = this.rival) == null ? void 0 : _this$rival7.score) || m.rankTarget) + ' 分 · ' + (record.delta > 0 ? '+' : '') + record.delta + ' 段位分';
            }
            this.persist();
            this.showResults(m, rankMessage, rankWon);
          }
        };
        _proto.showResults = function showResults(m, message, rankWon) {
          var _this17 = this;
          this.page = 'results';
          this.music.pause();
          var layer = this.makeNode('Results overlay');
          layer.active = !this.webOverlay;
          layer.addComponent(UITransform).setContentSize(1280, 720);
          layer.addComponent(BlockInputEvents);
          var shade = layer.addComponent(Graphics);
          shade.fillColor = new Color(5, 14, 24, 170);
          shade.rect(-640, -360, 1280, 720);
          shade.fill();
          this.panel(0, 0, 650, 410, layer);
          this.label(m.route ? m.status === 'won' ? '墨痕已镇封' : '远征结束' : m.mode === 'ranked' ? rankWon ? '论 剑 获 胜' : '论剑未达标' : '重整心境，再入雨中', 0, 132, 600, 60, 34, layer);
          this.label(m.route ? "\u5B8C\u6210 " + m.route.cleared + "/3 \u6BB5 \xB7 " + Math.ceil(m.elapsed) + " \u79D2" + (m.status === 'won' ? ' · 奖励 36 修炼点' : '') : message || '击破 ' + m.kills + ' · 境界 ' + m.level + ' · 修炼点 ' + this.profile.coins + ' 已保留', 0, 61, 600, 48, 22, layer);
          this.label(m.mode === 'ranked' ? rankName(this.profile.rank.rating) + ' · ' + this.profile.rank.rating + ' 段位分' : '本局最高 ' + m.bestCombo + ' 连斩 · 完成悬赏 ' + Math.floor(m.kills / 8) + ' 次', 0, 2, 580, 35, 20, layer, gold);
          this.button('永久修炼', -135, -65, 230, 62, function () {
            _this17.model = null;
            _this17.training();
          }, layer);
          this.button('返回渡口', 135, -65, 230, 62, function () {
            return _this17.menu();
          }, layer);
          this.button(m.mode === 'ranked' ? '再战 AI 排位' : m.route ? '再次远征' : '再入无限试炼', 0, -146, 500, 54, function () {
            return _this17.startRun(false, m.mode);
          }, layer);
        };
        _proto.drawMeters = function drawMeters(m) {
          var g = this.meters;
          g.clear();
          if (this.webOverlay) return;
          var accent = this.palette.accent;
          g.fillColor = new Color(5, 21, 27, 235);
          g.roundRect(-535, 290, 245, 10, 5);
          g.fill();
          g.fillColor = m.player.hp / m.maxHp < .3 ? red : accent;
          g.roundRect(-533, 292, 241 * m.player.hp / m.maxHp, 6, 3);
          g.fill();
          g.fillColor = gold;
          g.rect(-533, 279, 241 * m.xp / (4 + m.level), 3);
          g.fill();
          for (var _iterator14 = _createForOfIteratorHelperLoose(this.skillPositions), _step14; !(_step14 = _iterator14()).done;) {
            var _step14$value = _step14.value,
              id = _step14$value[0],
              position = _step14$value[1];
            var x = position.x,
              y = position.y,
              r = position.r;
            var cd = m.cd[id];
            var locked = id === 'nova' && !this.profile.nodes.nova || id === 'frost' && m.level < 3 || id === 'flame' && m.level < 2 || id === 'storm' && m.level < 5;
            if (cd > 0 || locked) {
              g.fillColor = new Color(5, 20, 26, locked ? 155 : 95);
              g.circle(x, y, r - 2);
              g.fill();
            }
            if (id === 'heavy' && m.player.charging) {
              g.strokeColor = gold;
              g.lineWidth = 4;
              g.arc(x, y, r + 3, Math.PI / 2, Math.PI / 2 + Math.PI * 2 * Math.min(1, m.player.charge / 1.1), false);
              g.stroke();
            }
          }
          if (m.mode === 'ranked') return;
          g.fillColor = new Color(13, 32, 42, 170);
          g.circle(550, 150, 46);
          g.fill();
          for (var iy = -3; iy <= 3; iy++) for (var ix = -3; ix <= 3; ix++) {
            var t = m.world.sample(m.player.x + ix * 105, m.player.y + iy * 105);
            g.fillColor = t.water ? t.ice ? new Color(188, 225, 241) : new Color(88, 158, 180) : t.biome === 'snow' ? new Color(208, 224, 225) : t.biome === 'dry' ? gold : new Color(131, 173, 115);
            g.rect(550 + ix * 9 - 4, 150 + iy * 9 - 4, 8, 8);
            g.fill();
          }
          g.fillColor = paper;
          g.circle(550, 150, 3);
          g.fill();
        };
        _proto.renderFX = function renderFX(m) {
          var active = new Set(m.effects);
          for (var _iterator15 = _createForOfIteratorHelperLoose(this.fxViews), _step15; !(_step15 = _iterator15()).done;) {
            var _step15$value = _step15.value,
              effect = _step15$value[0],
              n = _step15$value[1];
            if (!active.has(effect)) {
              n.destroy();
              this.fxViews["delete"](effect);
            }
          }
          var paths = {
            light: 'slash_mid',
            combo_finisher: 'slash_long',
            heavy: 'slash_long',
            rain: 'ink_burst',
            nova: 'ink_cloud',
            enemy_slash: 'slash_mid',
            enemy_heavy: 'impact_heavy',
            enemy_wave: 'rain_ring',
            hit: 'impact_heavy',
            frost: 'rain_ring',
            flame: 'ink_burst',
            storm: 'ink_cloud',
            lightning: 'impact_heavy',
            heal: 'rain_ring',
            level: 'rain_ring',
            hurt: 'ink_burst',
            dodge: 'splash_rain'
          };
          for (var _iterator16 = _createForOfIteratorHelperLoose(m.effects), _step16; !(_step16 = _iterator16()).done;) {
            var f = _step16.value;
            var _n3 = this.fxViews.get(f);
            if (!_n3) {
              _n3 = this.makeNode('effect', this.fxRoot);
              var size = f.kind === 'hit' ? 65 : Math.min(330, f.radius * 1.35);
              this.image('art/vfx/' + (paths[f.kind] || 'rain_ring'), 0, 20, size, f.kind === 'heal' || f.kind === 'level' || f.kind === 'dodge' ? 60 : size * .8, _n3);
              if (['heavy', 'combo_finisher', 'rain', 'nova', 'enemy_heavy', 'frost'].includes(f.kind)) this.image('art/vfx/' + (f.kind === 'heavy' || f.kind === 'combo_finisher' ? 'ink_stroke' : 'rain_ring'), 0, -5, size * 1.05, 75, _n3);
              if (f.kind === 'rain') for (var i = 0; i < 3; i++) {
                var slash = this.image('art/vfx/slash_long', -100 + i * 100, 40, 100, 140, _n3);
                slash.angle = -45;
              }
              if (f.text) this.label(f.text, 0, 70, 130, 35, 24, _n3, gold);
              _n3.addComponent(UIOpacity);
              if (f.kind === 'frost' || f.kind === 'flame' || f.kind === 'lightning' || f.kind === 'storm' || f.kind === 'combo_finisher') {
                var tint = f.kind === 'frost' ? new Color(155, 225, 255) : f.kind === 'flame' ? new Color(255, 156, 84) : f.kind === 'combo_finisher' ? new Color(142, 245, 225) : new Color(205, 178, 255);
                for (var _iterator17 = _createForOfIteratorHelperLoose(_n3.getComponentsInChildren(Sprite)), _step17; !(_step17 = _iterator17()).done;) {
                  var s = _step17.value;
                  s.color = tint;
                }
              }
              if (!this.seenFinisher.has(f)) {
                this.seenFinisher.add(f);
                if (f.kind === 'heavy') this.screenShake = Math.max(this.screenShake, 6.5);else if (f.kind === 'combo_finisher') this.screenShake = Math.max(this.screenShake, 4.5);else if (f.kind === 'nova' || f.kind === 'storm' || f.kind === 'hurt' || f.kind === 'danger') this.screenShake = Math.max(this.screenShake, 7.5);
              }
              this.fxViews.set(f, _n3);
            }
            var t = 1 - f.life / f.max;
            _n3.setPosition(f.x, f.y + (f.text ? t * 35 : 0));
            _n3.setScale(.85 + t * .3, .85 + t * .3);
            if (f.kind === 'light' || f.kind === 'heavy' || f.kind === 'combo_finisher') _n3.angle = f.angle || 0;
            _n3.getComponent(UIOpacity).opacity = Math.min(255, f.life / f.max * 420);
            if (!this.heard.has(f)) {
              this.heard.add(f);
              var sound = f.kind === 'light' ? 'attack_light_swish' : f.kind === 'heavy' || f.kind === 'combo_finisher' ? 'attack_heavy_slice' : f.kind === 'hit' ? 'hit_paper' : f.kind === 'rain' || f.kind === 'nova' ? 'rain_chain_ink' : '';
              var clip = this.clips.get(sound);
              if (clip && !this.muted) this.sound.playOneShot(clip, .45);
            }
          }
        };
        _proto.drawWeather = function drawWeather(m, dt) {
          var w = m.world,
            g = this.weatherGfx;
          g.clear();
          this.climateClock += dt;
          var snow = w.weather === 'snow',
            rain = w.weather === 'rain' || w.weather === 'storm';
          var color = snow ? new Color(225, 239, 244, 70) : w.weather === 'heat' ? new Color(246, 190, 85, 30) : w.weather === 'cloud' ? new Color(67, 78, 99, 40) : rain ? new Color(37, 58, 86, 50) : new Color(244, 221, 157, 15);
          g.fillColor = color;
          g.rect(-640, -360, 1280, 720);
          g.fill();
          if (w.weather === 'sun' || w.weather === 'heat') {
            g.fillColor = new Color(255, 236, 171, w.weather === 'heat' ? 25 : 14);
            for (var i = 0; i < 3; i++) {
              var shift = Math.sin(this.climateClock * .07 + i) * 30;
              g.moveTo(-650 + i * 310 + shift, 360);
              g.lineTo(-510 + i * 310 + shift, 360);
              g.lineTo(-90 + i * 310 + shift, -360);
              g.lineTo(-250 + i * 310 + shift, -360);
              g.close();
              g.fill();
            }
          }
          if (w.night > 0) {
            g.fillColor = new Color(9, 18, 47, Math.min(130, w.night * 150));
            g.rect(-640, -360, 1280, 720);
            g.fill();
          }
          if (rain || snow) {
            g.strokeColor = snow ? new Color(245, 251, 255, 210) : new Color(188, 219, 234, 140);
            g.lineWidth = snow ? 2 : 1;
            var count = snow ? 65 : 110;
            for (var _i3 = 0; _i3 < count; _i3++) {
              var x = (_i3 * 197.3 + Math.sin(this.climateClock + _i3) * 14 + this.climateClock * (snow ? 17 : 90)) % 1400 - 700,
                y = ((_i3 * 83.9 - this.climateClock * (snow ? 44 : 420)) % 800 + 800) % 800 - 400;
              if (snow) {
                g.fillColor = new Color(241, 249, 251, 190);
                g.circle(x, y, 1.5 + _i3 % 3 * .5);
                g.fill();
              } else {
                g.moveTo(x, y);
                g.lineTo(x - 7, y + 20);
              }
            }
            g.stroke();
          }
          if (w.weather === 'storm' && Math.sin(w.weatherTime * 1.7) > .985) {
            g.fillColor = new Color(220, 230, 255, 95);
            g.rect(-640, -360, 1280, 720);
            g.fill();
            g.strokeColor = new Color(230, 236, 255);
            g.lineWidth = 3;
            g.moveTo(210, 360);
            g.lineTo(180, 235);
            g.lineTo(210, 250);
            g.lineTo(150, 100);
            g.stroke();
          }
        };
        _proto.drawRoute = function drawRoute(m, g) {
          var route = m.route;
          if (!route || route.phase === 'complete' || route.waiting) return;
          var _route$marker = route.marker,
            x = _route$marker.x,
            y = _route$marker.y,
            radius = _route$marker.radius;
          g.fillColor = new Color(25, 145, 139, 43);
          g.circle(x, y, radius);
          g.fill();
          g.strokeColor = cyan;
          g.lineWidth = 3;
          g.circle(x, y, radius);
          g.stroke();
          g.fillColor = gold;
          g.circle(x, y, 7);
          g.fill();
          if (route.fraction > 0) {
            g.strokeColor = gold;
            g.lineWidth = 6;
            g.arc(x, y, radius + 4, Math.PI / 2, Math.PI / 2 + Math.PI * 2 * route.fraction, false);
            g.stroke();
          }
          var dx = x - m.player.x,
            dy = y - m.player.y,
            dist = Math.hypot(dx, dy);
          if (dist > radius) {
            var ux = dx / dist,
              uy = dy / dist,
              nx = -uy,
              ny = ux,
              r = 68;
            var tipX = m.player.x + ux * (r + 16),
              tipY = m.player.y + uy * (r + 16);
            var baseX = m.player.x + ux * r,
              baseY = m.player.y + uy * r;
            g.fillColor = gold;
            g.moveTo(tipX, tipY);
            g.lineTo(baseX + nx * 9, baseY + ny * 9);
            g.lineTo(baseX - nx * 9, baseY - ny * 9);
            g.close();
            g.fill();
            g.strokeColor = new Color(14, 30, 37, 220);
            g.lineWidth = 1.5;
            g.stroke();
          }
        };
        _proto.draw = function draw(m) {
          var g = this.gfx;
          g.clear();
          this.drawRoute(m, g);
          if (m.shrine) {
            var s = m.shrine,
              scol = s.kind === 'heal' ? new Color(115, 232, 175) : s.kind === 'haste' ? cyan : gold;
            g.fillColor = new Color(scol.r, scol.g, scol.b, 36);
            g.circle(s.x, s.y, 68);
            g.fill();
            g.strokeColor = scol;
            g.lineWidth = 2.5;
            g.circle(s.x, s.y, 68);
            g.stroke();
            g.fillColor = scol;
            g.circle(s.x, s.y, 9 + Math.sin(m.elapsed * 6) * 2);
            g.fill();
            if (s.progress > 0) {
              g.strokeColor = gold;
              g.lineWidth = 5;
              g.arc(s.x, s.y, 73, Math.PI / 2, Math.PI / 2 + Math.PI * 2 * Math.min(1, s.progress / 1.1), false);
              g.stroke();
            }
            if (!m.route) {
              var dx = s.x - m.player.x,
                dy = s.y - m.player.y,
                dist = Math.hypot(dx, dy);
              if (dist > 110) {
                var ux = dx / dist,
                  uy = dy / dist,
                  nx = -uy,
                  ny = ux,
                  r = 62;
                g.fillColor = scol;
                g.moveTo(m.player.x + ux * (r + 14), m.player.y + uy * (r + 14));
                g.lineTo(m.player.x + ux * r + nx * 8, m.player.y + uy * r + ny * 8);
                g.lineTo(m.player.x + ux * r - nx * 8, m.player.y + uy * r - ny * 8);
                g.close();
                g.fill();
              }
            }
          }
          for (var _iterator18 = _createForOfIteratorHelperLoose(this.dashGhosts), _step18; !(_step18 = _iterator18()).done;) {
            var dg = _step18.value;
            var a = Math.floor(130 * dg.life / .26);
            g.fillColor = new Color(131, 219, 191, a);
            g.ellipse(dg.x, dg.y + 30, 20, 38);
            g.fill();
          }
          for (var _iterator19 = _createForOfIteratorHelperLoose(m.enemies), _step19; !(_step19 = _iterator19()).done;) {
            var e = _step19.value;
            g.fillColor = new Color(7, 19, 24, 80);
            g.ellipse(e.x, e.y, 32, 12);
            g.fill();
            if (e.routeGuard) {
              var enraged = e.hp <= e.max / 2;
              g.strokeColor = enraged ? red : gold;
              g.lineWidth = enraged ? 6 : 5;
              g.circle(e.x, e.y, enraged ? 46 + Math.sin(m.elapsed * 12) * 3 : 43);
              g.stroke();
            }
            g.fillColor = new Color(6, 18, 24, 200);
            g.roundRect(e.x - 31, e.y + 81, 62, 8, 3);
            g.fill();
            g.fillColor = e.routeGuard ? gold : red;
            g.roundRect(e.x - 29, e.y + 83, 58 * e.hp / e.max, 4, 2);
            g.fill();
            if (e.state === 'windup') {
              g.strokeColor = gold;
              g.lineWidth = 3;
              g.circle(e.aim.x, e.aim.y, e.kind === 2 || e.kind === 5 ? 100 : e.kind === 1 || e.kind === 4 ? 25 : 60);
              g.stroke();
              g.fillColor = new Color(224, 100, 68, 55);
              var radius = e.kind === 2 || e.kind === 5 ? 100 : e.kind === 1 || e.kind === 4 ? 25 : 60;
              g.circle(e.aim.x, e.aim.y, radius);
              g.fill();
              var duration = enemyWindup(e);
              g.strokeColor = red;
              g.lineWidth = 5;
              g.arc(e.aim.x, e.aim.y, radius + 4, Math.PI / 2, Math.PI / 2 + Math.PI * 2 * Math.max(.02, 1 - e.timer / duration), false);
              g.stroke();
              if (e.kind === 3 || e.kind === 1 || e.kind === 4) {
                g.lineWidth = 2;
                g.strokeColor = new Color(227, 106, 87, 165);
                g.moveTo(e.x, e.y);
                g.lineTo(e.aim.x, e.aim.y);
                g.stroke();
              }
            }
          }
          for (var _iterator20 = _createForOfIteratorHelperLoose(m.bullets), _step20; !(_step20 = _iterator20()).done;) {
            var b = _step20.value;
            g.fillColor = gold;
            g.circle(b.x, b.y, 7);
            g.fill();
            g.strokeColor = red;
            g.moveTo(b.x, b.y);
            g.lineTo(b.x - b.vx * .06, b.y - b.vy * .06);
            g.stroke();
          }
          for (var _iterator21 = _createForOfIteratorHelperLoose(m.effects), _step21; !(_step21 = _iterator21()).done;) {
            var f = _step21.value;
            if (['light', 'combo_finisher', 'heavy', 'rain', 'nova', 'hit', 'flame', 'storm'].includes(f.kind)) continue;
            var t = 1 - f.life / f.max;
            g.lineWidth = f.kind === 'heavy' ? 6 : 3;
            g.strokeColor = f.kind === 'danger' || f.kind === 'hurt' ? red : f.kind === 'heal' ? cyan : gold;
            g.circle(f.x, f.y, Math.max(1, f.radius * (.45 + t * .55)));
            g.stroke();
          }
          if (m.player.charging) {
            var full = m.player.charge >= 1.1;
            g.lineWidth = full ? 5 : 4;
            g.strokeColor = full ? gold : new Color(242, 200, 127, 190);
            g.circle(m.player.x, m.player.y, full ? 54 + Math.sin(m.elapsed * 18) * 5 : 30 + m.player.charge * 22);
            g.stroke();
          }
        };
        return ArenaGame;
      }(Component)) || _class));
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/Assist.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './GameModel.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, cclegacy, distance;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      distance = module.distance;
    }],
    execute: function () {
      exports('advance', advance);
      cclegacy._RF.push({}, "20174BQn6FKvZozi3sbsQD8", "Assist", undefined);

      /** Local gameplay AI: no network, no language model, no user data upload. */
      var AdaptiveDirector = exports('AdaptiveDirector', /*#__PURE__*/function () {
        function AdaptiveDirector() {
          this.pressure = .35;
          this.factor = 1;
          this.reason = '适应中';
          this.hp = 100;
          this.kills = 0;
          this.clock = 0;
          this.injury = 0;
          this.defeated = 0;
        }
        var _proto = AdaptiveDirector.prototype;
        _proto.step = function step(dt, m, enabled) {
          this.injury += Math.max(0, this.hp - m.player.hp);
          this.defeated += Math.max(0, m.kills - this.kills);
          this.hp = m.player.hp;
          this.kills = m.kills;
          this.clock += dt;
          if (!enabled || m.mode === 'ranked') {
            m.difficulty = 1;
            this.reason = m.mode === 'ranked' ? '排位固定强度' : '固定强度';
            return;
          }
          if (this.clock < 2) return;
          var danger = Math.min(1, this.injury / 25 + (1 - m.player.hp / m.maxHp) * .85 + Math.min(1, m.enemies.length / 12) * .2);
          this.pressure = this.pressure * .7 + danger * .3;
          var target = this.pressure > .55 ? .76 : this.pressure < .25 && this.defeated > 2 ? 1.16 : 1;
          this.factor += Math.max(-.08, Math.min(.08, target - this.factor));
          m.difficulty = this.factor;
          this.reason = this.factor < .93 ? '舒缓 · 留出回息窗口' : this.factor > 1.06 ? '突破 · 增加来敌压力' : '均衡 · 跟随你的节奏';
          this.injury = 0;
          this.defeated = 0;
          this.clock = 0;
        };
        return AdaptiveDirector;
      }());
      var AutoPilot = exports('AutoPilot', /*#__PURE__*/function () {
        function AutoPilot() {
          this.turn = 0;
        }
        var _proto2 = AutoPilot.prototype;
        _proto2.plan = function plan(dt, m) {
          this.turn += dt;
          var p = m.player,
            near = m.enemies.filter(function (e) {
              return e.hp > 0;
            }).sort(function (a, b) {
              return distance(a, p) - distance(b, p);
            });
          if (p.hp < m.maxHp * .65) m.attack('heal');
          if (m.points) m.spend(p.hp < m.maxHp * .5 ? 2 : m.haste < 2 ? 3 : 1);
          var x = Math.cos(this.turn * .23),
            y = Math.sin(this.turn * .23),
            danger = false;
          var target = near[0];
          if (target) {
            var d = distance(target, p) || 1;
            var approach = d > 170 ? 1 : d < 95 ? -1 : 0;
            var tx = (target.x - p.x) / d,
              ty = (target.y - p.y) / d;
            x = tx * approach - ty * .75;
            y = ty * approach + tx * .75;
            if (d < 230) m.attack('rain');
            if (d < 225 && near.length > 1) {
              m.attack('frost');
              m.attack('flame');
            }
            if (d < 300 && near.length > 2) m.attack('nova');
            if (d < 480) m.attack('storm');
            if (d < 115 && !p.charging) m.attack('light');
            if (d < 190 && !p.charging && m.cd.heavy <= 0) m.chargeBegin();
            if (p.charging && (p.charge >= 1.1 || d > 260)) m.chargeRelease();
          } else m.cancelCharge();
          for (var _iterator = _createForOfIteratorHelperLoose(near), _step; !(_step = _iterator()).done;) {
            var e = _step.value;
            if (e.state !== 'windup') continue;
            var _d = distance(p, e.aim),
              r = e.kind === 2 || e.kind === 5 ? 145 : 100;
            if (_d < r) {
              x += (p.x - e.aim.x) / (_d || 1) * 3;
              y += (p.y - e.aim.y) / (_d || 1) * 3;
              if (_d < 5) {
                x += 2;
                y += 1;
              }
              danger = true;
            }
          }
          for (var _iterator2 = _createForOfIteratorHelperLoose(m.bullets), _step2; !(_step2 = _iterator2()).done;) {
            var b = _step2.value;
            var _d2 = distance(b, p);
            if (_d2 < 110) {
              x += (p.x - b.x) / (_d2 || 1) * 2;
              y += (p.y - b.y) / (_d2 || 1) * 2;
              danger = true;
            }
          }
          var length = Math.hypot(x, y) || 1;
          var move = {
            x: x / length,
            y: y / length
          };
          if (danger && m.cd.dodge <= 0) m.dodge(move);
          return move;
        };
        return AutoPilot;
      }());

      /** Substeps preserve hit windows, collision and cooldowns at 2/3/4x. */
      function advance(m, realDt, speed, manual, auto, pilot, director, adaptive) {
        var remaining = Math.min(.1, Math.max(0, realDt)) * Math.max(1, Math.min(4, speed)),
          move = manual;
        while (remaining > 1e-7 && m.status === 'playing') {
          var step = Math.min(1 / 60, remaining);
          if (pilot) move = pilot.plan(step, m);
          m.step(step, move, auto);
          director.step(step, m, adaptive);
          remaining -= step;
        }
        return move;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/GameModel.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './World.ts', './TrialRoute.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, _createClass, cclegacy, World, normalizeRouteRecord, TrialRoute, RELICS;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _extends = module.extends;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      World = module.World;
    }, function (module) {
      normalizeRouteRecord = module.normalizeRouteRecord;
      TrialRoute = module.TrialRoute;
      RELICS = module.RELICS;
    }],
    execute: function () {
      exports({
        buy: buy,
        cost: cost,
        enemyWindup: enemyWindup,
        freshProfile: freshProfile,
        normalize: normalize,
        validRun: validRun
      });
      cclegacy._RF.push({}, "5e251iCdSpAxaTEsfhMxEQ9", "GameModel", undefined);
      var talents = exports('talents', ['blade', 'body', 'rain', 'heal', 'nova', 'flow']);
      var talentNames = exports('talentNames', {
        blade: '剑意',
        body: '根骨',
        rain: '雨刃',
        heal: '回息',
        nova: '墨潮',
        flow: '身法'
      });
      var clamp = function clamp(v, a, b) {
        return Math.max(a, Math.min(b, v));
      };
      var distance = exports('distance', function distance(a, b) {
        return Math.hypot(a.x - b.x, a.y - b.y);
      });
      function enemyWindup(e) {
        return e.routeGuard && e.hp <= e.max / 2 ? .72 : e.kind === 2 || e.kind === 5 ? 1.1 : e.kind === 1 || e.kind === 4 ? .8 : e.kind === 3 ? .45 : .65;
      }
      function freshProfile() {
        return {
          version: 1,
          seq: 0,
          coins: 0,
          kills: 0,
          wins: 0,
          nodes: {
            blade: 0,
            body: 0,
            rain: 1,
            heal: 1,
            nova: 0,
            flow: 0
          }
        };
      }
      function cost(p, t) {
        return (t === 'nova' ? 18 : 10) * (p.nodes[t] + 1);
      }
      function buy(p, t) {
        if (!talents.includes(t) || p.nodes[t] >= 5 || p.coins < cost(p, t)) return false;
        p.coins -= cost(p, t);
        p.nodes[t]++;
        return true;
      }
      function normalize(raw) {
        if (!raw || typeof raw !== 'object') return null;
        var d = raw;
        if (d.version !== 1 || !d.nodes || typeof d.seq !== 'number') return null;
        var finite = function finite(v, max) {
          return Number.isFinite(v) ? Math.floor(clamp(v, 0, max)) : 0;
        };
        var p = freshProfile();
        p.seq = finite(d.seq, 1e9);
        p.coins = finite(d.coins, 1e7);
        p.kills = finite(d.kills, 1e8);
        p.wins = finite(d.wins, 1e7);
        if (Array.isArray(d.loadout)) {
          var valid = ['rain', 'heal', 'nova', 'frost', 'flame', 'storm'];
          var selected = d.loadout.filter(function (v, i, a) {
            return valid.includes(v) && a.indexOf(v) === i;
          }).slice(0, 3);
          for (var _i = 0, _valid = valid; _i < _valid.length; _i++) {
            var v = _valid[_i];
            if (selected.length < 3 && !selected.includes(v)) selected.push(v);
          }
          p.loadout = selected;
        }
        for (var _iterator = _createForOfIteratorHelperLoose(talents), _step; !(_step = _iterator()).done;) {
          var t = _step.value;
          p.nodes[t] = finite(d.nodes[t], 5);
        }
        p.nodes.rain = Math.max(1, p.nodes.rain);
        p.nodes.heal = Math.max(1, p.nodes.heal);
        if (d.settings) p.settings = {
          speed: [1, 2, 3, 4].includes(d.settings.speed) ? d.settings.speed : 1,
          takeover: !!d.settings.takeover,
          adaptive: d.settings.adaptive !== false,
          mood: ['wander', 'warm', 'rainy', 'frost'].includes(d.settings.mood) ? d.settings.mood : 'wander'
        };
        p.memberUntil = finite(d.memberUntil || 0, 1e14);
        if (d.expedition) p.expedition = normalizeRouteRecord(d.expedition);
        if (d.rank) {
          var r = d.rank;
          p.rank = {
            rating: Math.max(800, finite(r.rating, 5000)),
            best: finite(r.best, 1e7),
            matches: finite(r.matches, 1e7),
            wins: finite(r.wins, 1e7),
            history: Array.isArray(r.history) ? r.history.filter(function (h) {
              return h && typeof h.id === 'string' && Number.isFinite(h.score) && Number.isFinite(h.delta) && Number.isFinite(h.target) && Number.isFinite(h.at);
            }).slice(0, 12) : []
          };
        }
        if (d.run && validRun(d.run)) p.run = d.run;
        return p;
      }
      function validRun(r) {
        if (!r || !Array.isArray(r.enemies) || r.enemies.length > 20) return false;
        for (var _iterator2 = _createForOfIteratorHelperLoose(['wave', 'hp', 'x', 'y', 'xp', 'level', 'points', 'power', 'vitality', 'haste', 'kills', 'spawned', 'elapsed']), _step2; !(_step2 = _iterator2()).done;) {
          var k = _step2.value;
          if (!Number.isFinite(r[k])) return false;
        }
        if (r.wave < 1 || r.wave > 9999 || r.wave % 1 || r.level < 1 || r.level > 10000 || r.hp <= 0 || r.hp > 1000000 || r.power < 0 || r.power > 10000 || r.vitality < 0 || r.vitality > 100000 || r.haste < 0 || r.haste > 100 || r.points < 0 || r.points > 10000) return false;
        return r.enemies.every(function (e) {
          return Number.isFinite(e.id) && Number.isFinite(e.x) && Number.isFinite(e.y) && Number.isFinite(e.hp) && Number.isFinite(e.max) && e.max > 0 && e.max < 1000000 && e.hp >= 0 && e.hp <= e.max && [0, 1, 2, 3, 4, 5].includes(e.kind);
        });
      }
      var Model = exports('Model', /*#__PURE__*/function () {
        function Model(profile, save) {
          var _this = this;
          this.player = {
            x: 0,
            y: 0,
            hp: 100,
            invuln: 0,
            charge: 0,
            charging: false,
            facing: 1
          };
          this.world = void 0;
          this.enemies = [];
          this.bullets = [];
          this.effects = [];
          this.combo = 0;
          this.bestCombo = 0;
          this.comboUntil = 0;
          this.comboStep = 0;
          this.comboWindow = -1;
          this.comboFlowUntil = -1;
          this.hasteUntil = -1;
          this.poseTimer = 0;
          this.attackPose = 'idle';
          this.wave = 1;
          this.spawned = 0;
          this.kills = 0;
          this.elapsed = 0;
          this.xp = 0;
          this.level = 1;
          this.points = 0;
          this.power = 0;
          this.vitality = 0;
          this.haste = 0;
          this.rest = 0;
          this.rivalSave = void 0;
          this.mode = 'explore';
          this.rankId = '';
          this.rankTarget = 180;
          this.difficulty = 1;
          this.route = void 0;
          this.shrine = void 0;
          this.status = 'playing';
          this.cd = {
            light: 0,
            heavy: 0,
            rain: 0,
            heal: 0,
            nova: 0,
            dodge: 0,
            frost: 0,
            flame: 0,
            storm: 0
          };
          this.serial = 0;
          this.spawnClock = 0;
          this.autoClock = 0;
          this.assaultClock = 0;
          this.shrineClock = 10;
          this.profile = profile;
          this.world = new World(undefined, save == null ? void 0 : save.world);
          this.player.hp = this.maxHp;
          if (save && validRun(save)) {
            this.rivalSave = save.rival && validRun(_extends({}, save.rival, {
              hp: Math.max(1, save.rival.hp)
            })) ? save.rival : undefined;
            this.combo = save.combo || 0;
            this.bestCombo = save.bestCombo || 0;
            this.comboUntil = save.comboUntil || 0;
            this.mode = save.mode === 'ranked' || save.mode === 'expedition' ? save.mode : 'explore';
            this.rankId = save.rankId || '';
            this.rankTarget = save.rankTarget || 180;
            if (this.mode === 'expedition') this.route = new TrialRoute(save.route);
            for (var _iterator3 = _createForOfIteratorHelperLoose(['wave', 'spawned', 'kills', 'elapsed', 'xp', 'level', 'points', 'power', 'vitality', 'haste']), _step3; !(_step3 = _iterator3()).done;) {
              var _k = _step3.value;
              this[_k] = save[_k];
            }
            this.player.x = save.x;
            this.player.y = save.y;
            this.player.hp = clamp(save.hp, 1, this.maxHp);
            this.player.invuln = 1;
            this.enemies = save.enemies.filter(function (e) {
              return e.hp > 0;
            }).map(function (e) {
              var _this$route;
              return _extends({}, e, {
                x: e.x,
                y: e.y,
                state: 'move',
                timer: 0,
                aim: {
                  x: e.x,
                  y: e.y
                },
                flash: 0,
                routeGuard: !!e.routeGuard && ((_this$route = _this.route) == null ? void 0 : _this$route.phase) === 'fight'
              });
            });
            this.serial = Math.max.apply(Math, [0].concat(this.enemies.map(function (e) {
              return e.id;
            })));
            if (save.cooldowns) for (var _i2 = 0, _arr = Object.keys(this.cd); _i2 < _arr.length; _i2++) {
              var k = _arr[_i2];
              var value = save.cooldowns[k];
              if (Number.isFinite(value)) this.cd[k] = clamp(value, 0, 30);
            }
          }
        }
        var _proto = Model.prototype;
        _proto.snapshot = function snapshot() {
          var _this$route2;
          return JSON.parse(JSON.stringify({
            wave: this.wave,
            hp: this.player.hp,
            x: this.player.x,
            y: this.player.y,
            xp: this.xp,
            level: this.level,
            points: this.points,
            power: this.power,
            vitality: this.vitality,
            haste: this.haste,
            kills: this.kills,
            spawned: this.spawned,
            enemies: this.enemies,
            elapsed: this.elapsed,
            cooldowns: this.cd,
            world: this.world.snapshot(),
            mode: this.mode,
            route: (_this$route2 = this.route) == null ? void 0 : _this$route2.snapshot(),
            rankId: this.rankId,
            rankTarget: this.rankTarget,
            combo: this.combo,
            bestCombo: this.bestCombo,
            comboUntil: this.comboUntil,
            rival: this.rivalSave
          }));
        };
        _proto.startExpedition = function startExpedition() {
          this.mode = 'expedition';
          this.route = new TrialRoute();
        };
        _proto.selectRelic = function selectRelic(id) {
          var _this$route3;
          if (this.status !== 'playing') return false;
          var choice = (_this$route3 = this.route) == null ? void 0 : _this$route3.select(id);
          if (!choice) return false;
          if (choice === 'spring') this.player.hp = Math.min(this.maxHp, this.player.hp + 45);
          this.fx('level', this.player, 72, .7, RELICS[choice].name);
          return true;
        };
        _proto.finishExpedition = function finishExpedition(won) {
          var _this$profile$expedit;
          if (!this.route || this.status !== 'playing') return;
          var record = (_this$profile$expedit = this.profile.expedition) != null ? _this$profile$expedit : normalizeRouteRecord();
          record.attempts++;
          record.farthest = Math.max(record.farthest, this.route.cleared);
          if (won) {
            record.clears++;
            var duration = Math.max(1, Math.ceil(this.elapsed));
            record.bestTime = record.bestTime ? Math.min(record.bestTime, duration) : duration;
            this.profile.coins += 36;
            this.profile.wins++;
          }
          this.profile.expedition = record;
          this.status = won ? 'won' : 'lost';
          delete this.profile.run;
        };
        _proto.advanceExpedition = function advanceExpedition(dt) {
          var route = this.route;
          if (!route) return;
          route.tick(dt, this.player);
          if (route.phase === 'complete') {
            this.finishExpedition(true);
            return;
          }
          if (route.phase === 'fight' && !this.enemies.some(function (e) {
            return e.routeGuard && e.hp > 0;
          })) {
            var _x = route.marker.x + 90;
            var _y = route.marker.y + 55;
            var hp = 48;
            this.enemies.push({
              id: ++this.serial,
              x: _x,
              y: _y,
              kind: 5,
              hp: hp,
              max: hp,
              state: 'move',
              timer: 0,
              aim: {
                x: _x,
                y: _y
              },
              flash: 0,
              routeGuard: true
            });
          }
          if (route.chapter !== 3 || route.phase !== 'hold') return;
          this.assaultClock -= dt;
          if (this.assaultClock > 0 || this.enemies.length >= 17) return;
          this.assaultClock = 3.5;
          var angle = this.elapsed * 1.77;
          var x = route.marker.x + Math.cos(angle) * 255;
          var y = route.marker.y + Math.sin(angle) * 255;
          this.enemies.push({
            id: ++this.serial,
            x: x,
            y: y,
            kind: 3,
            hp: 18,
            max: 18,
            state: 'move',
            timer: 0,
            aim: {
              x: x,
              y: y
            },
            flash: 0
          });
        };
        _proto.nearestEnemy = function nearestEnemy() {
          var nearest;
          var limit = Infinity;
          for (var _iterator4 = _createForOfIteratorHelperLoose(this.enemies), _step4; !(_step4 = _iterator4()).done;) {
            var enemy = _step4.value;
            if (enemy.hp <= 0) continue;
            var dx = enemy.x - this.player.x;
            var dy = enemy.y - this.player.y;
            var squared = dx * dx + dy * dy;
            if (squared < limit) {
              limit = squared;
              nearest = enemy;
            }
          }
          return nearest;
        };
        _proto.moveEnemy = function moveEnemy(e, dt) {
          var d = distance(e, this.player);
          var big = e.kind === 2 || e.kind === 5;
          var ranged = e.kind === 1 || e.kind === 4;
          var enrage = e.routeGuard && e.hp <= e.max / 2;
          var range = ranged ? 340 : big ? 115 : e.kind === 3 ? 140 : 70;
          if (e.state === 'move') {
            if (d > range) {
              var speed = enrage ? 82 : big ? 46 : e.kind === 3 ? 145 : 75 + Math.min(40, this.wave * 4);
              e.x += (this.player.x - e.x) / (d || 1) * speed * dt;
              e.y += (this.player.y - e.y) / (d || 1) * speed * dt;
              return;
            }
            e.state = 'windup';
            e.timer = enemyWindup(e);
            e.aim = {
              x: this.player.x,
              y: this.player.y
            };
            return;
          }
          e.timer -= dt;
          if (e.timer > 0) return;
          if (e.state === 'recover') {
            e.state = 'move';
            return;
          }
          if (ranged) {
            this.fx('enemy_wave', e, 70, .4);
            var angle = Math.atan2(e.aim.y - e.y, e.aim.x - e.x);
            for (var _i3 = 0, _arr2 = e.kind === 4 ? [-.22, 0, .22] : [0]; _i3 < _arr2.length; _i3++) {
              var offset = _arr2[_i3];
              this.bullets.push({
                x: e.x,
                y: e.y,
                vx: Math.cos(angle + offset) * 210,
                vy: Math.sin(angle + offset) * 210,
                life: 4,
                damage: 9 + Math.min(10, this.wave)
              });
            }
          } else {
            if (e.kind === 3) {
              e.x = e.aim.x;
              e.y = e.aim.y;
            }
            var radius = big ? 100 : 60;
            this.fx(e.kind === 5 ? 'lightning' : big ? 'enemy_heavy' : 'enemy_slash', e.aim, radius, .36);
            if (distance(this.player, e.aim) < radius) this.damagePlayer(enrage ? 22 : big ? 18 : 9);
          }
          e.state = 'recover';
          e.timer = enrage ? .58 : .8;
        };
        _proto.fx = function fx(kind, p, radius, life, text) {
          if (life === void 0) {
            life = .4;
          }
          this.effects.push(_extends({}, p, {
            kind: kind,
            radius: radius,
            life: life,
            max: life,
            text: text
          }));
          if (this.effects.length > 48) this.effects.shift();
        };
        _proto.hurt = function hurt(e, n) {
          if (e.hp <= 0) return;
          e.hp = Math.max(0, e.hp - n);
          e.flash = .12;
          this.fx('hit', e, 26, .22, String(Math.round(n)));
          if (!e.hp) {
            var _this$route4;
            this.kills++;
            this.profile.kills++;
            this.profile.coins += e.routeGuard ? 12 : e.kind === 2 ? 3 : 2;
            if (e.routeGuard) (_this$route4 = this.route) == null || _this$route4.defeatGuard();
            this.combo = this.elapsed <= this.comboUntil ? this.combo + 1 : 1;
            this.bestCombo = Math.max(this.bestCombo, this.combo);
            this.comboUntil = this.elapsed + 4;
            if (this.combo % 5 === 0) this.profile.coins += 2;
            if (this.kills % 8 === 0) {
              this.points++;
              this.profile.coins += 8;
              this.fx('bounty', this.player, 90, .8, '悬赏完成 +8');
            }
            this.xp++;
            while (this.xp >= 4 + this.level) {
              this.xp -= 4 + this.level;
              this.level++;
              this.points++;
              this.player.hp = Math.min(this.maxHp, this.player.hp + 10);
              this.fx('level', this.player, 65, .55);
            }
          }
        };
        _proto.spend = function spend(which) {
          var _this$route5;
          if ((_this$route5 = this.route) != null && _this$route5.waiting || this.points <= 0 || ![1, 2, 3].includes(which)) return false;
          this.points--;
          if (which === 1) this.power += 2;
          if (which === 2) {
            this.vitality += 15;
            this.player.hp = Math.min(this.maxHp, this.player.hp + 25);
          }
          if (which === 3) this.haste += 1;
          return true;
        };
        _proto.chargeBegin = function chargeBegin() {
          var _this$route6;
          if (this.status !== 'playing' || (_this$route6 = this.route) != null && _this$route6.waiting || this.cd.heavy > 0 || this.player.charging) return false;
          this.player.charging = true;
          this.player.charge = 0;
          return true;
        };
        _proto.cancelCharge = function cancelCharge() {
          this.player.charging = false;
          this.player.charge = 0;
        };
        _proto.chargeRelease = function chargeRelease() {
          if (!this.player.charging) return false;
          var tier = this.player.charge >= 1.1 ? 2 : this.player.charge >= .5 ? 1 : 0;
          this.cancelCharge();
          return this.attack('heavy', tier);
        };
        _proto.attack = function attack(skill, tier) {
          var _this$route7,
            _this$route8,
            _this2 = this;
          if (tier === void 0) {
            tier = 0;
          }
          if (this.status !== 'playing' || (_this$route7 = this.route) != null && _this$route7.waiting || this.cd[skill] > 0) return false;
          var cooldown = (_this$route8 = this.route) != null && _this$route8.has('tempo') ? .8 : 1;
          if (skill === 'nova' && !this.profile.nodes.nova) return false;
          if (skill === 'flame' && this.level < 2 || skill === 'frost' && this.level < 3 || skill === 'storm' && this.level < 5) return false;
          if (skill === 'frost' || skill === 'flame' || skill === 'storm') {
            this.cd[skill] = (skill === 'flame' ? 6 : skill === 'frost' ? 8 : 11) * cooldown;
            var wet = this.world.weather === 'rain' || this.world.weather === 'storm';
            var targets = this.enemies.filter(function (e) {
              return e.hp > 0 && distance(e, _this2.player) < (skill === 'storm' ? 480 : 230);
            });
            if (skill === 'storm') targets = targets.sort(function (a, b) {
              return distance(a, _this2.player) - distance(b, _this2.player);
            }).slice(0, 3);
            for (var _iterator5 = _createForOfIteratorHelperLoose(targets), _step5; !(_step5 = _iterator5()).done;) {
              var e = _step5.value;
              var wasFrozen = (e.frozenUntil || 0) > this.elapsed;
              if (skill === 'frost') e.frozenUntil = this.elapsed + 2.2;
              if (skill === 'flame') {
                e.burnUntil = this.elapsed + (wet ? 1.5 : 4);
                e.burnTick = 0;
              }
              this.hurt(e, this.damage * (skill === 'storm' ? wet || wasFrozen ? 3.5 : 2.5 : skill === 'flame' ? wet ? .8 : 1.5 : 1.25));
              if (skill === 'flame' && wasFrozen && e.hp > 0) {
                e.frozenUntil = 0;
                this.hurt(e, this.damage * .6);
                this.fx('hit', e, 54, .35, '碎冰');
              }
              if (skill === 'storm') {
                this.fx('lightning', e, 60, .45);
                if (wet || wasFrozen) {
                  var chained = 0;
                  for (var _iterator6 = _createForOfIteratorHelperLoose(this.enemies), _step6; !(_step6 = _iterator6()).done;) {
                    var other = _step6.value;
                    if (other !== e && other.hp > 0 && distance(other, e) < 165 && chained < 2) {
                      chained++;
                      this.hurt(other, this.damage * .8);
                      this.fx('lightning', other, 45, .32, '感电');
                    }
                  }
                }
              }
            }
            if (skill === 'frost') this.world.icePatches.push({
              x: this.player.x,
              y: this.player.y,
              life: 20
            });
            this.fx(skill, this.player, skill === 'storm' ? 190 : 220, .5);
            return true;
          }
          if (skill === 'heal') {
            var _this$route9;
            if (this.player.hp >= this.maxHp) return false;
            this.player.hp = Math.min(this.maxHp, this.player.hp + 24 + this.profile.nodes.heal * 6 + ((_this$route9 = this.route) != null && _this$route9.has('spring') ? 15 : 0));
            this.cd.heal = Math.max(5, 13 - this.profile.nodes.heal);
            this.fx('heal', this.player, 70, .65);
            return true;
          }
          if (skill === 'dodge') return false;
          var lightMul = 1,
            lightCd = .32,
            lightRadius = 112,
            stepIdx = 0;
          if (skill === 'light') {
            stepIdx = this.comboWindow > 0 && this.elapsed <= this.comboWindow ? (this.comboStep + 1) % 3 : 0;
            this.comboStep = stepIdx;
            this.comboWindow = this.elapsed + 1.05;
            if (stepIdx === 1) {
              lightMul = 1.15;
              lightRadius = 118;
            } else if (stepIdx === 2) {
              lightMul = 1.5;
              lightCd = .38;
              lightRadius = 134;
              this.comboFlowUntil = this.elapsed + 1.2;
              for (var _iterator7 = _createForOfIteratorHelperLoose(['rain', 'heal', 'nova', 'frost', 'flame', 'storm']), _step7; !(_step7 = _iterator7()).done;) {
                var k = _step7.value;
                this.cd[k] = Math.max(0, this.cd[k] - .4);
              }
            }
          }
          this.cd[skill] = (skill === 'light' ? lightCd : skill === 'heavy' ? .65 : skill === 'rain' ? Math.max(2.5, 6 - this.profile.nodes.rain * .6 - this.haste * .3) : Math.max(7, 15 - this.profile.nodes.nova)) * cooldown;
          var radius = skill === 'light' ? lightRadius : skill === 'heavy' ? 145 + tier * 40 : skill === 'rain' ? 230 : 300;
          var nearest = this.nearestEnemy();
          var aim = nearest ? {
            x: nearest.x - this.player.x,
            y: nearest.y - this.player.y
          } : {
            x: this.player.facing,
            y: 0
          };
          var len = Math.hypot(aim.x, aim.y) || 1;
          if (Math.abs(aim.x) > .01) this.player.facing = aim.x > 0 ? 1 : -1;
          if (skill === 'light' && stepIdx === 2) {
            var stepDist = nearest ? Math.min(14, Math.max(0, len - 26)) : 14;
            this.player.x += aim.x / len * stepDist;
            this.player.y += aim.y / len * stepDist;
          }
          for (var _iterator8 = _createForOfIteratorHelperLoose(this.enemies), _step8; !(_step8 = _iterator8()).done;) {
            var _e = _step8.value;
            var d = distance(_e, this.player);
            var dot = ((_e.x - this.player.x) * aim.x + (_e.y - this.player.y) * aim.y) / (Math.max(d, 1) * len);
            if (d < radius && (skill === 'rain' || skill === 'nova' || dot > -.15)) {
              var _wasFrozen = (_e.frozenUntil || 0) > this.elapsed;
              this.hurt(_e, this.damage * (skill === 'light' ? lightMul : skill === 'heavy' ? 1.8 + tier * .8 : skill === 'rain' ? 1.85 : 3));
              if (skill === 'heavy' && _wasFrozen && _e.hp > 0) {
                _e.frozenUntil = 0;
                this.hurt(_e, this.damage * .6);
                this.fx('hit', _e, 58, .36, '碎冰');
              }
              if (_e.hp > 0) {
                _e.state = 'recover';
                _e.timer = skill === 'heavy' ? .7 : skill === 'nova' ? .9 : skill === 'rain' ? .35 : .16;
                var push = skill === 'heavy' ? 28 + tier * 10 : skill === 'nova' ? 42 : skill === 'light' && stepIdx === 2 ? 22 : 9;
                var ex = _e.x - this.player.x,
                  ey = _e.y - this.player.y,
                  ed = Math.hypot(ex, ey) || 1;
                _e.x += ex / ed * push;
                _e.y += ey / ed * push;
              }
            }
          }
          if (skill === 'nova') {
            var cleared = 0;
            for (var _iterator9 = _createForOfIteratorHelperLoose(this.bullets), _step9; !(_step9 = _iterator9()).done;) {
              var b = _step9.value;
              if (distance(b, this.player) < radius) {
                b.life = 0;
                cleared++;
              }
            }
            if (cleared > 0) {
              this.bullets = this.bullets.filter(function (b) {
                return b.life > 0;
              });
              this.fx('level', this.player, 120, .45, '清弹 ×' + cleared);
            }
          }
          if (skill === 'heavy' && this.shrine && distance(this.shrine, this.player) < 120) this.claimShrine();
          this.poseTimer = skill === 'heavy' ? .42 : .28;
          this.attackPose = skill === 'light' ? 'light' + stepIdx : skill;
          this.fx(skill === 'light' && stepIdx === 2 ? 'combo_finisher' : skill, this.player, radius, skill === 'heavy' ? .35 : .28);
          this.effects[this.effects.length - 1].angle = Math.atan2(aim.y, aim.x) * 180 / Math.PI;
          return true;
        };
        _proto.dodge = function dodge(move) {
          var _this$route10;
          if (this.cd.dodge > 0 || this.status !== 'playing' || (_this$route10 = this.route) != null && _this$route10.waiting) return false;
          var x = move.x,
            y = move.y;
          var len = Math.hypot(x, y);
          if (len) {
            x /= len;
            y /= len;
          } else {
            x = this.player.facing;
            y = 0;
          }
          this.cancelCharge();
          this.player.x += x * 100;
          this.player.y += y * 100;
          this.poseTimer = .32;
          this.attackPose = 'dodge';
          this.player.invuln = .38;
          this.cd.dodge = Math.max(.4, 1 - this.profile.nodes.flow * .1);
          this.fx('dodge', this.player, 45);
          return true;
        };
        _proto.claimShrine = function claimShrine() {
          var s = this.shrine;
          if (!s) return;
          this.shrine = undefined;
          if (s.kind === 'heal') {
            this.player.hp = Math.min(this.maxHp, this.player.hp + 28);
            this.fx('heal', this.player, 92, .65, '灵泉 +28');
          } else if (s.kind === 'haste') {
            this.hasteUntil = this.elapsed + 8;
            this.fx('level', this.player, 92, .65, '墨韵迅捷');
          } else {
            this.profile.coins += 6;
            this.fx('nova', this.player, 190, .55, '破阵清波 +6');
            for (var _iterator10 = _createForOfIteratorHelperLoose(this.enemies), _step10; !(_step10 = _iterator10()).done;) {
              var e = _step10.value;
              if (e.hp > 0 && distance(e, this.player) < 220) {
                this.hurt(e, this.damage * 1.8);
                if (e.hp > 0) {
                  var dx = e.x - this.player.x,
                    dy = e.y - this.player.y,
                    d = Math.hypot(dx, dy) || 1;
                  e.x += dx / d * 55;
                  e.y += dy / d * 55;
                }
              }
            }
          }
        };
        _proto.step = function step(dt, move, auto) {
          var _this$route11,
            _this$route12,
            _this$route13,
            _this3 = this;
          if (auto === void 0) {
            auto = true;
          }
          dt = clamp(dt, 0, .05);
          if (this.status !== 'playing' || (_this$route11 = this.route) != null && _this$route11.waiting) return;
          this.elapsed += dt;
          if (this.elapsed > this.comboUntil) this.combo = 0;
          this.world.step(dt);
          this.poseTimer = Math.max(0, this.poseTimer - dt);
          var cdRate = this.hasteUntil > this.elapsed ? 1.45 : 1;
          for (var _i4 = 0, _arr3 = Object.keys(this.cd); _i4 < _arr3.length; _i4++) {
            var k = _arr3[_i4];
            this.cd[k] = Math.max(0, this.cd[k] - dt * cdRate);
          }
          this.player.invuln = Math.max(0, this.player.invuln - dt);
          var ground = this.world.sample(this.player.x, this.player.y);
          var len = Math.hypot(move.x, move.y) || 1,
            speed = (this.player.charging ? 70 : 230 * ((_this$route12 = this.route) != null && _this$route12.has('stride') ? 1.18 : 1)) * (ground.water && !ground.ice ? .65 : ground.ice ? 1.15 : 1);
          this.player.x = this.player.x + move.x / Math.max(1, len) * speed * dt;
          this.player.y = this.player.y + move.y / Math.max(1, len) * speed * dt;
          if (move.x) this.player.facing = move.x > 0 ? 1 : -1;
          if (this.player.charging) this.player.charge = Math.min(1.4, this.player.charge + dt * (this.elapsed <= this.comboFlowUntil ? 1.4 : 1));
          if (this.mode !== 'ranked') {
            if (this.shrine) {
              this.shrine.life -= dt;
              if (distance(this.shrine, this.player) <= 68) {
                this.shrine.progress += dt;
                if (this.shrine.progress >= 1.1) this.claimShrine();
              }
              if (this.shrine && this.shrine.life <= 0) this.shrine = undefined;
            } else {
              this.shrineClock -= dt;
              if (this.shrineClock <= 0) {
                this.shrineClock = 20;
                var a = (Math.sin((this.wave * 37 + this.elapsed) * 73.1 + this.world.seed) * 43758.5453 % 1 + 1) % 1 * Math.PI * 2;
                var kinds = ['heal', 'haste', 'pulse'];
                var kind = kinds[(this.wave + this.kills) % 3];
                this.shrine = {
                  id: ++this.serial,
                  x: this.player.x + Math.cos(a) * 285,
                  y: this.player.y + Math.sin(a) * 245,
                  kind: kind,
                  progress: 0,
                  life: 22
                };
              }
            }
          }
          this.advanceExpedition(dt);
          if (this.status !== 'playing' || (_this$route13 = this.route) != null && _this$route13.waiting) return;
          this.autoClock -= dt;
          if (auto && !this.player.charging && this.autoClock <= 0 && this.enemies.some(function (e) {
            return e.hp > 0 && distance(e, _this3.player) < 100;
          })) {
            this.attack('light');
            this.autoClock = .38;
          }
          this.spawnClock -= dt;
          if (this.spawned < this.quota && this.spawnClock <= 0 && this.enemies.length < 18) {
            var _a = (Math.sin((this.spawned + this.wave * 73) * 127.1 + this.world.seed) * 43758.5453 % 1 + 1) % 1 * Math.PI * 2;
            var terrain = this.world.sample(this.player.x, this.player.y);
            var choices = terrain.biome === 'snow' || this.world.weather === 'snow' ? [0, 2, 4, 4, 5] : terrain.biome === 'dry' || this.world.weather === 'heat' ? [0, 1, 3, 3, 2] : [0, 1, 2, 3, 4, 5];
            var _kind = choices[(this.spawned + this.wave) % choices.length];
            var hp = (_kind === 2 || _kind === 5 ? 25 : _kind === 1 || _kind === 4 ? 14 : 9) + this.wave * 3;
            var x = this.player.x + Math.cos(_a) * 650,
              y = this.player.y + Math.sin(_a) * 440;
            this.enemies.push({
              id: ++this.serial,
              x: x,
              y: y,
              kind: _kind,
              hp: hp,
              max: hp,
              state: 'move',
              timer: 0,
              aim: {
                x: x,
                y: y
              },
              flash: 0
            });
            this.spawned++;
            this.spawnClock = Math.max(.45, (1.4 - this.wave * .1) / this.difficulty);
          }
          for (var _iterator11 = _createForOfIteratorHelperLoose(this.enemies), _step11; !(_step11 = _iterator11()).done;) {
            var _this$route14;
            var e = _step11.value;
            if (e.hp <= 0) continue;
            if (e.burnUntil && e.burnUntil > this.elapsed) {
              e.burnTick = (e.burnTick || 0) - dt;
              if (e.burnTick <= 0) {
                this.hurt(e, this.damage * .35);
                e.burnTick = .5;
              }
            }
            if (e.hp <= 0 || (_this$route14 = this.route) != null && _this$route14.waiting || (e.frozenUntil || 0) > this.elapsed) continue;
            e.flash = Math.max(0, e.flash - dt);
            this.moveEnemy(e, dt);
          }
          for (var _iterator12 = _createForOfIteratorHelperLoose(this.bullets), _step12; !(_step12 = _iterator12()).done;) {
            var b = _step12.value;
            b.x += b.vx * dt;
            b.y += b.vy * dt;
            b.life -= dt;
            if (distance(b, this.player) < 22) {
              this.damagePlayer(b.damage);
              b.life = 0;
            }
          }
          this.bullets = this.bullets.filter(function (b) {
            return b.life > 0;
          });
          if (this.bullets.length > 50) this.bullets.splice(0, this.bullets.length - 50);
          this.enemies = this.enemies.filter(function (e) {
            return e.hp > 0 && (e.routeGuard || distance(e, _this3.player) < 1800);
          });
          for (var _iterator13 = _createForOfIteratorHelperLoose(this.effects), _step13; !(_step13 = _iterator13()).done;) {
            var f = _step13.value;
            f.life -= dt;
          }
          this.effects = this.effects.filter(function (f) {
            return f.life > 0;
          });
          if (this.spawned >= this.quota && !this.enemies.length) {
            this.rest += dt;
            if (this.rest > 2.5) {
              if (this.wave % 6 === 0) {
                this.profile.wins++;
                this.profile.coins += 20;
              }
              this.wave++;
              this.spawned = 0;
              this.rest = 0;
              this.player.hp = Math.min(this.maxHp, this.player.hp + 15);
            }
          }
          if (this.mode === 'ranked' && this.elapsed >= 90 && this.status === 'playing') {
            this.status = 'won';
            delete this.profile.run;
          }
        };
        _proto.damagePlayer = function damagePlayer(n) {
          var _this$route15, _this$route16;
          if (this.player.invuln > 0 || this.status !== 'playing' || (_this$route15 = this.route) != null && _this$route15.waiting) return;
          this.player.hp = Math.max(0, this.player.hp - n * this.difficulty * ((_this$route16 = this.route) != null && _this$route16.has('shell') ? .8 : 1));
          this.player.invuln = .75;
          this.fx('hurt', this.player, 35, .4);
          if (!this.player.hp) {
            this.cancelCharge();
            if (this.route) this.finishExpedition(false);else {
              this.status = 'lost';
              delete this.profile.run;
            }
          }
        };
        _createClass(Model, [{
          key: "maxHp",
          get: function get() {
            return 100 + this.profile.nodes.body * 8 + this.vitality;
          }
        }, {
          key: "damage",
          get: function get() {
            var _this$route17;
            return (5 + this.profile.nodes.blade + this.power + (this.level - 1) * .5) * ((_this$route17 = this.route) != null && _this$route17.has('edge') ? 1.25 : 1);
          }
        }, {
          key: "quota",
          get: function get() {
            return 7 + this.wave * 3;
          }
        }]);
        return Model;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/HudTheme.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc'], function (exports) {
  var _construct, cclegacy, Color;
  return {
    setters: [function (module) {
      _construct = module.construct;
    }, function (module) {
      cclegacy = module.cclegacy;
      Color = module.Color;
    }],
    execute: function () {
      exports('themeFor', themeFor);
      cclegacy._RF.push({}, "06abaCp7h1K5rUcYImiOk7D", "HudTheme", undefined);
      function themeFor(mood, weather) {
        var id = mood === 'wander' ? weather === 'snow' ? 'frost' : weather === 'heat' ? 'warm' : weather === 'rain' || weather === 'storm' ? 'rainy' : 'wander' : mood;
        var palette = {
          wander: {
            name: '青岚',
            skin: 'rain',
            rgb: [131, 219, 191],
            back: [13, 35, 37]
          },
          warm: {
            name: '暖阳',
            skin: 'firefly',
            rgb: [255, 202, 113],
            back: [49, 31, 24]
          },
          rainy: {
            name: '听雨',
            skin: 'rain',
            rgb: [123, 196, 255],
            back: [13, 26, 48]
          },
          frost: {
            name: '霜华',
            skin: 'ice',
            rgb: [207, 185, 255],
            back: [28, 24, 48]
          }
        };
        var p = palette[id];
        return {
          id: id,
          name: p.name,
          skin: p.skin,
          accent: _construct(Color, p.rgb),
          back: _construct(Color, p.back.concat([235])),
          text: new Color(238, 243, 234),
          soft: _construct(Color, p.rgb.concat([80]))
        };
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/main", ['./ArenaGame.ts', './Assist.ts', './GameModel.ts', './HudTheme.ts', './Ranked.ts', './RankedRival.ts', './SaveStore.ts', './TrialRoute.ts', './World.ts', './WorldPainter.ts'], function () {
  return {
    setters: [null, null, null, null, null, null, null, null, null, null],
    execute: function () {}
  };
});

System.register("chunks:///_virtual/Ranked.ts", ['cc'], function (exports) {
  var cclegacy;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports({
        rankName: rankName,
        settleRank: settleRank,
        targetScore: targetScore,
        trialScore: trialScore
      });
      cclegacy._RF.push({}, "a04abLD1zdHtrpjiijykHFI", "Ranked", undefined);
      var freshRank = exports('freshRank', function freshRank() {
        return {
          rating: 1000,
          best: 0,
          matches: 0,
          wins: 0,
          history: []
        };
      });
      function rankName(rating) {
        return rating < 1100 ? '青竹' : rating < 1250 ? '白银' : rating < 1450 ? '金翎' : rating < 1700 ? '玄玉' : '宗师';
      }
      function targetScore(rating) {
        return Math.round(180 + (rating - 1000) * .15);
      }
      function trialScore(kills, wave, elapsed, hpRatio) {
        return Math.round(kills * 12 + (wave - 1) * 35 + Math.min(90, elapsed) * .6 + Math.max(0, hpRatio) * 25);
      }
      function settleRank(p, id, score, target, won) {
        var rank = p.rank || (p.rank = freshRank()),
          existing = rank.history.find(function (r) {
            return r.id === id;
          });
        if (existing) return existing;
        var delta = won ? Math.max(12, Math.min(40, Math.round(18 + (score - target) * .08))) : -Math.max(8, Math.min(24, Math.round(15 + (target - score) * .03)));
        var record = {
          id: id,
          score: score,
          target: target,
          delta: delta,
          won: won,
          at: Date.now()
        };
        rank.rating = Math.max(800, rank.rating + delta);
        rank.matches++;
        if (won) rank.wins++;
        rank.best = Math.max(rank.best, score);
        rank.history.unshift(record);
        rank.history = rank.history.slice(0, 12);
        return record;
      }
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/RankedRival.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './GameModel.ts', './World.ts', './Assist.ts', './Ranked.ts'], function (exports) {
  var _createClass, _extends, cclegacy, Model, freshProfile, World, advance, AutoPilot, AdaptiveDirector, trialScore;
  return {
    setters: [function (module) {
      _createClass = module.createClass;
      _extends = module.extends;
    }, function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      Model = module.Model;
      freshProfile = module.freshProfile;
    }, function (module) {
      World = module.World;
    }, function (module) {
      advance = module.advance;
      AutoPilot = module.AutoPilot;
      AdaptiveDirector = module.AdaptiveDirector;
    }, function (module) {
      trialScore = module.trialScore;
    }],
    execute: function () {
      cclegacy._RF.push({}, "091b5QGJYFLhoIGCv7cm1xB", "RankedRival", undefined);

      /** A real local AI runs its own same-seed arena alongside the player. */
      var RankedRival = exports('RankedRival', /*#__PURE__*/function () {
        function RankedRival(rating, world, save) {
          this.model = void 0;
          this.pilot = new AutoPilot();
          this.director = new AdaptiveDirector();
          var profile = freshProfile(),
            strength = Math.max(0, Math.min(5, Math.floor((rating - 1000) / 200)));
          profile.nodes.blade = strength;
          profile.nodes.body = strength;
          profile.nodes.nova = rating >= 1250 ? 1 : 0;
          this.model = new Model(profile, save ? _extends({}, save, {
            hp: Math.max(1, save.hp)
          }) : undefined);
          if ((save == null ? void 0 : save.hp) === 0) {
            this.model.player.hp = 0;
            this.model.status = 'lost';
          } else if (save && save.elapsed >= 90) this.model.status = 'won';
          if (!save) this.model.world = new World(undefined, world);
          this.model.mode = 'ranked';
        }
        var _proto = RankedRival.prototype;
        _proto.step = function step(realDt, speed) {
          advance(this.model, realDt, speed, {
            x: 0,
            y: 0
          }, true, this.pilot, this.director, false);
        };
        _proto.snapshot = function snapshot() {
          return this.model.snapshot();
        };
        _createClass(RankedRival, [{
          key: "score",
          get: function get() {
            var m = this.model;
            return trialScore(m.kills, m.wave, m.elapsed, m.player.hp / m.maxHp);
          }
        }]);
        return RankedRival;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/SaveStore.ts", ['cc', './GameModel.ts'], function (exports) {
  var cclegacy, normalize, freshProfile;
  return {
    setters: [function (module) {
      cclegacy = module.cclegacy;
    }, function (module) {
      normalize = module.normalize;
      freshProfile = module.freshProfile;
    }],
    execute: function () {
      cclegacy._RF.push({}, "901a9P/LjFPlIpaAGSd5okV", "SaveStore", undefined);
      var SaveStore = exports('SaveStore', /*#__PURE__*/function () {
        function SaveStore(storage, prefix) {
          if (prefix === void 0) {
            prefix = 'tingyu-reborn-v1-';
          }
          this.storage = storage;
          this.prefix = prefix;
        }
        var _proto = SaveStore.prototype;
        _proto.load = function load() {
          var candidates = [];
          for (var _i = 0, _arr = [0, 1]; _i < _arr.length; _i++) {
            var slot = _arr[_i];
            try {
              var raw = this.storage.getItem(this.prefix + slot);
              var p = raw ? normalize(JSON.parse(raw)) : null;
              if (p) candidates.push(p);
            } catch (_unused) {}
          }
          return candidates.sort(function (a, b) {
            return b.seq - a.seq;
          })[0] || freshProfile();
        };
        _proto.save = function save(p) {
          var old = p.seq;
          try {
            p.seq++;
            var _key = this.prefix + p.seq % 2;
            var _value = JSON.stringify(p);
            this.storage.setItem(_key, _value);
            if (this.storage.getItem(_key) !== _value) throw Error('save verification failed');
            return true;
          } catch (_unused2) {
            p.seq = old;
            return false;
          }
        };
        return SaveStore;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/TrialRoute.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc'], function (exports) {
  var _createForOfIteratorHelperLoose, _extends, _createClass, cclegacy;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _extends = module.extends;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports({
        normalizeRouteRecord: normalizeRouteRecord,
        restoreRoute: restoreRoute
      });
      cclegacy._RF.push({}, "92f772bUoROcogqR5BqLsBP", "TrialRoute", undefined);
      var RELICS = exports('RELICS', {
        edge: {
          name: '砺锋石',
          description: '所有攻击伤害提高 25%'
        },
        shell: {
          name: '护身符',
          description: '所受伤害降低 20%'
        },
        stride: {
          name: '疾行羽',
          description: '常态移动速度提高 18%'
        },
        tempo: {
          name: '流转铃',
          description: '攻击与元素技能冷却缩短 20%'
        },
        spring: {
          name: '回春露',
          description: '立即回复 45 点生命，并强化此后回息'
        },
        ward: {
          name: '镇墨印',
          description: '封印阵眼时蓄印速度提高 35%'
        }
      });
      var ROUTE = [{
        name: '听雨碑',
        x: 245,
        y: 10,
        radius: 94,
        seconds: 2.2,
        task: '点亮石碑'
      }, {
        name: '断墨桥',
        x: 620,
        y: 145,
        radius: 108,
        seconds: 0,
        task: '击倒鎏墨巡卫'
      }, {
        name: '回澜阵',
        x: 290,
        y: 405,
        radius: 108,
        seconds: 9,
        task: '在阵眼中完成封印'
      }];
      var REWARDS = [['edge', 'shell', 'stride'], ['tempo', 'spring', 'ward'], []];
      function normalizeRouteRecord(record) {
        var count = function count(value, limit) {
          return typeof value === 'number' && Number.isFinite(value) ? Math.max(0, Math.min(limit, Math.floor(value))) : 0;
        };
        var attempts = count(record == null ? void 0 : record.attempts, 1000000);
        return {
          attempts: attempts,
          clears: count(record == null ? void 0 : record.clears, attempts),
          bestTime: count(record == null ? void 0 : record.bestTime, 864000),
          farthest: count(record == null ? void 0 : record.farthest, ROUTE.length)
        };
      }
      function restoreRoute(data) {
        if (!data || !Number.isInteger(data.index) || data.index < 0 || data.index >= ROUTE.length) {
          return {
            index: 0,
            phase: 'seek',
            progress: 0,
            relics: []
          };
        }
        var index = data.index;
        var validPhases = ['seek', index === 1 ? 'fight' : 'hold'];
        if (index < ROUTE.length - 1) validPhases.push('choose');
        var phase = validPhases.includes(data.phase) ? data.phase : 'seek';
        var progress = phase === 'hold' && Number.isFinite(data.progress) ? Math.max(0, Math.min(ROUTE[index].seconds, data.progress)) : 0;
        var relics = [];
        if (Array.isArray(data.relics)) {
          var _loop = function _loop() {
            var pool = _step.value;
            var chosen = data.relics.find(function (id) {
              return pool.includes(id);
            });
            if (chosen) relics.push(chosen);
          };
          for (var _iterator = _createForOfIteratorHelperLoose(REWARDS.slice(0, index)), _step; !(_step = _iterator()).done;) {
            _loop();
          }
        }
        return {
          index: index,
          phase: phase,
          progress: progress,
          relics: relics
        };
      }
      var TrialRoute = exports('TrialRoute', /*#__PURE__*/function () {
        function TrialRoute(save) {
          this.state = void 0;
          this.state = restoreRoute(save);
        }
        var _proto = TrialRoute.prototype;
        _proto.has = function has(id) {
          return this.relics.includes(id);
        };
        _proto.snapshot = function snapshot() {
          return _extends({}, this.state, {
            relics: [].concat(this.state.relics)
          });
        };
        _proto.select = function select(id) {
          var choice = this.choices.find(function (relic) {
            return relic === id;
          });
          if (!choice) return undefined;
          this.state = {
            index: this.state.index + 1,
            phase: 'seek',
            progress: 0,
            relics: [].concat(this.state.relics, [choice])
          };
          return choice;
        };
        _proto.defeatGuard = function defeatGuard() {
          if (this.phase === 'fight') this.state.phase = 'choose';
        };
        _proto.tick = function tick(dt, player) {
          if (this.phase !== 'seek' && this.phase !== 'hold') return;
          var inRange = Math.hypot(player.x - this.marker.x, player.y - this.marker.y) <= this.marker.radius;
          if (this.phase === 'seek') {
            if (!inRange) return;
            this.state.phase = this.chapter === 2 ? 'fight' : 'hold';
          }
          if (this.phase !== 'hold') return;
          var delta = inRange ? dt * (this.chapter === 3 && this.has('ward') ? 1.35 : 1) : -dt * .75;
          this.state.progress = Math.max(0, this.state.progress + delta);
          if (this.state.progress >= this.marker.seconds) {
            this.state.phase = this.chapter === ROUTE.length ? 'complete' : 'choose';
          }
        };
        _proto.instruction = function instruction(player) {
          if (this.phase === 'complete') return '三段墨痕已镇封';
          if (this.waiting) return '选一件遗物再继续';
          if (this.phase === 'fight') return '优先击破金环标记的巡卫';
          var dx = this.marker.x - player.x;
          var dy = this.marker.y - player.y;
          if (Math.hypot(dx, dy) <= this.marker.radius) {
            return this.marker.task + " " + Math.floor(this.fraction * 100) + "%";
          }
          var horizontal = Math.abs(dx) > 35 ? dx > 0 ? '东' : '西' : '';
          var vertical = Math.abs(dy) > 35 ? dy > 0 ? '北' : '南' : '';
          return "\u5411" + vertical + horizontal + "\u884C " + Math.round(Math.hypot(dx, dy)) + " \u6B65 \xB7 " + this.marker.task;
        };
        _createClass(TrialRoute, [{
          key: "marker",
          get: function get() {
            return ROUTE[this.state.index];
          }
        }, {
          key: "phase",
          get: function get() {
            return this.state.phase;
          }
        }, {
          key: "chapter",
          get: function get() {
            return this.state.index + 1;
          }
        }, {
          key: "cleared",
          get: function get() {
            return this.phase === 'complete' || this.phase === 'choose' ? this.chapter : this.chapter - 1;
          }
        }, {
          key: "waiting",
          get: function get() {
            return this.phase === 'choose';
          }
        }, {
          key: "fraction",
          get: function get() {
            return this.marker.seconds ? Math.min(1, this.state.progress / this.marker.seconds) : 0;
          }
        }, {
          key: "relics",
          get: function get() {
            return this.state.relics;
          }
        }, {
          key: "choices",
          get: function get() {
            return this.waiting ? REWARDS[this.state.index] : [];
          }
        }]);
        return TrialRoute;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/World.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc'], function (exports) {
  var _createForOfIteratorHelperLoose, _createClass, cclegacy;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
    }],
    execute: function () {
      exports({
        hash: hash,
        noise: noise
      });
      cclegacy._RF.push({}, "469fd5kuDxKd7y54GSxwR9X", "World", undefined);
      var weatherNames = exports('weatherNames', {
        sun: '晴空',
        heat: '炎夏',
        cloud: '阴天',
        rain: '细雨',
        storm: '雷暴',
        snow: '飞雪'
      });
      var moodNames = exports('moodNames', {
        wander: '随心漫游',
        warm: '暖晴',
        rainy: '听雨',
        frost: '寒霜'
      });
      function hash(x, y, seed) {
        var n = Math.sin(x * 127.1 + y * 311.7 + seed * 13.37) * 43758.5453;
        return n - Math.floor(n);
      }
      function noise(x, y, seed) {
        var ix = Math.floor(x),
          iy = Math.floor(y);
        var u = x - ix,
          v = y - iy;
        u = u * u * (3 - 2 * u);
        v = v * v * (3 - 2 * v);
        var a = hash(ix, iy, seed),
          b = hash(ix + 1, iy, seed),
          c = hash(ix, iy + 1, seed),
          d = hash(ix + 1, iy + 1, seed);
        return a * (1 - u) * (1 - v) + b * u * (1 - v) + c * (1 - u) * v + d * u * v;
      }
      var World = exports('World', /*#__PURE__*/function () {
        function World(seed, save) {
          if (seed === void 0) {
            seed = Math.floor(Math.random() * 1e6);
          }
          this.seed = void 0;
          this.mood = 'wander';
          this.weather = 'sun';
          this.weatherTime = 0;
          this.freeze = 0;
          this.hour = 10;
          this.nextWeather = 35;
          this.turn = 0;
          this.icePatches = [];
          this.seed = seed;
          if (save && Number.isFinite(save.seed)) {
            this.seed = save.seed;
            this.mood = ['wander', 'warm', 'rainy', 'frost'].includes(save.mood) ? save.mood : 'wander';
            this.weather = ['sun', 'heat', 'cloud', 'rain', 'storm', 'snow'].includes(save.weather) ? save.weather : 'sun';
            this.weatherTime = Number.isFinite(save.weatherTime) ? Math.max(0, save.weatherTime) : 0;
            this.freeze = Number.isFinite(save.freeze) ? Math.max(0, Math.min(1, save.freeze)) : 0;
            this.hour = Number.isFinite(save.hour) ? (save.hour % 24 + 24) % 24 : 10;
            this.nextWeather = Number.isFinite(save.nextWeather) ? Math.max(1, save.nextWeather) : 35;
          }
        }
        var _proto = World.prototype;
        _proto.snapshot = function snapshot() {
          return {
            seed: this.seed,
            mood: this.mood,
            weather: this.weather,
            weatherTime: this.weatherTime,
            freeze: this.freeze,
            hour: this.hour,
            nextWeather: this.nextWeather
          };
        };
        _proto.setMood = function setMood(m) {
          this.mood = m;
          this.nextWeather = 3;
        };
        _proto.step = function step(dt) {
          this.weatherTime += dt;
          this.nextWeather -= dt;
          this.hour = (this.hour + dt / 20) % 24;
          if (this.nextWeather <= 0) {
            var pools = {
              wander: ['sun', 'heat', 'cloud', 'rain', 'storm', 'snow'],
              warm: ['sun', 'heat', 'sun', 'cloud', 'rain'],
              rainy: ['cloud', 'rain', 'rain', 'storm', 'sun'],
              frost: ['snow', 'snow', 'cloud', 'snow', 'sun']
            };
            var pool = pools[this.mood];
            var old = this.weather;
            var selected = pool[Math.floor(hash(Math.floor(this.weatherTime / 3), ++this.turn, this.seed) * pool.length)];
            if (selected === old && this.mood === 'wander') selected = pool[(pool.indexOf(selected) + 1) % pool.length];
            this.weather = selected;
            this.weatherTime = 0;
            this.nextWeather = 28 + hash(this.turn, 3, this.seed) * 32;
          }
          this.freeze = Math.max(0, Math.min(1, this.freeze + dt * (this.weather === 'snow' ? .018 : this.weather === 'heat' ? -.025 : this.weather === 'sun' ? -.012 : 0)));
          for (var _iterator = _createForOfIteratorHelperLoose(this.icePatches), _step; !(_step = _iterator()).done;) {
            var p = _step.value;
            p.life -= dt;
          }
          this.icePatches = this.icePatches.filter(function (p) {
            return p.life > 0;
          });
        };
        _proto.sample = function sample(x, y) {
          var climate = noise(x / 1800, y / 1800, this.seed),
            wet = noise(x / 700, y / 700, this.seed + 4);
          var center = Math.sin(x * .0013 + this.seed) * 180 + Math.sin(x * .0031) * 55;
          var band = Math.abs(Math.sin((y - center) / 610));
          var water = band < .12 + wet * .08;
          var frost = climate > .68 || this.freeze > .03 && this.freeze > 1 - band / (.12 + wet * .08) || this.icePatches.some(function (p) {
            return Math.hypot(p.x - x, p.y - y) < 230;
          });
          var biome = climate > .68 ? 'snow' : climate < .3 ? 'dry' : 'grass';
          return {
            biome: biome,
            water: water,
            ice: water && frost,
            climate: climate,
            wet: wet
          };
        };
        _createClass(World, [{
          key: "night",
          get: function get() {
            return this.hour < 6 ? (6 - this.hour) / 6 : this.hour > 18 ? (this.hour - 18) / 6 : 0;
          }
        }, {
          key: "phase",
          get: function get() {
            return this.hour < 6 ? '深夜' : this.hour < 9 ? '晨光' : this.hour < 17 ? '白昼' : this.hour < 20 ? '暮色' : '夜幕';
          }
        }]);
        return World;
      }());
      cclegacy._RF.pop();
    }
  };
});

System.register("chunks:///_virtual/WorldPainter.ts", ['./rollupPluginModLoBabelHelpers.js', 'cc', './World.ts'], function (exports) {
  var _createForOfIteratorHelperLoose, _createClass, cclegacy, Node, Layers, Graphics, Color, noise, hash;
  return {
    setters: [function (module) {
      _createForOfIteratorHelperLoose = module.createForOfIteratorHelperLoose;
      _createClass = module.createClass;
    }, function (module) {
      cclegacy = module.cclegacy;
      Node = module.Node;
      Layers = module.Layers;
      Graphics = module.Graphics;
      Color = module.Color;
    }, function (module) {
      noise = module.noise;
      hash = module.hash;
    }],
    execute: function () {
      cclegacy._RF.push({}, "23541ui4LZNjI6yvfnosX52", "WorldPainter", undefined);
      var S = 384;
      var WorldPainter = exports('WorldPainter', /*#__PURE__*/function () {
        function WorldPainter(root) {
          this.chunks = new Map();
          this.root = root;
        }
        var _proto = WorldPainter.prototype;
        _proto.update = function update(world, x, y) {
          var cx = Math.floor(x / S),
            cy = Math.floor(y / S);
          var wanted = new Set();
          var version = Math.floor(world.freeze * 6) + ':' + world.seed + ':' + world.icePatches.length;
          for (var dx = -2; dx <= 2; dx++) for (var dy = -2; dy <= 1; dy++) {
            var a = cx + dx,
              b = cy + dy,
              key = a + ':' + b;
            wanted.add(key);
            var c = this.chunks.get(key);
            if (!c) {
              var n = new Node('chunk ' + key);
              n.layer = Layers.Enum.UI_2D;
              this.root.addChild(n);
              n.addComponent(Graphics);
              c = {
                node: n,
                cx: a,
                cy: b,
                version: ''
              };
              this.chunks.set(key, c);
            }
            c.node.setPosition(a * S - x, b * S - y);
            if (c.version !== version) {
              this.paint(c.node.getComponent(Graphics), world, a, b);
              c.version = version;
            }
          }
          for (var _iterator = _createForOfIteratorHelperLoose(this.chunks), _step; !(_step = _iterator()).done;) {
            var _step$value = _step.value,
              _key = _step$value[0],
              _c = _step$value[1];
            if (!wanted.has(_key)) {
              _c.node.destroy();
              this.chunks["delete"](_key);
            }
          }
        };
        _proto.paint = function paint(g, w, cx, cy) {
          g.clear();
          var seed = w.seed;
          var rgb = function rgb(r, b, c, a) {
            if (a === void 0) {
              a = 255;
            }
            return new Color(r, b, c, a);
          };
          for (var iy = 0; iy < 12; iy++) for (var ix = 0; ix < 12; ix++) {
            var x = ix * 32,
              y = iy * 32,
              s = w.sample(cx * S + x + 16, cy * S + y + 16);
            var dryness = Math.max(0, (.38 - s.climate) / .38),
              snow = Math.max(w.freeze * .85, Math.max(0, (s.climate - .6) / .3));
            var base = [116 + (181 - 116) * dryness, 144 + (165 - 144) * dryness, 127 + (133 - 127) * dryness];
            var shade = noise((cx * S + x) / 380, (cy * S + y) / 380, seed + 7) * 5;
            g.fillColor = rgb(base[0] + (222 - base[0]) * snow + shade, base[1] + (232 - base[1]) * snow + shade, base[2] + (232 - base[2]) * snow + shade);
            g.rect(x, y, 32.5, 32.5);
            g.fill();
          }
          // Continuous polygon banks replace visible square water tiles.
          var period = Math.PI * 610,
            center = function center(wx) {
              return Math.sin(wx * .0013 + seed) * 180 + Math.sin(wx * .0031) * 55;
            };
          var mid = center(cx * S + S / 2);
          var lo = Math.floor((cy * S - mid) / period) - 1,
            hi = Math.ceil(((cy + 1) * S - mid) / period) + 1;
          var bound = function bound(v) {
            return Math.max(0, Math.min(S, v));
          };
          var river = function river(band, extra, factor, color) {
            g.fillColor = color;
            g.moveTo(0, bound(center(cx * S) + band * period - cy * S - (Math.asin(.12 + w.sample(cx * S, cy * S).wet * .08) * 610 + extra) * factor));
            for (var _x = 0; _x <= S; _x += 24) {
              var wx = cx * S + _x,
                width = (Math.asin(.12 + w.sample(wx, center(wx) + band * period).wet * .08) * 610 + extra) * factor;
              g.lineTo(_x, bound(center(wx) + band * period - cy * S - width));
            }
            for (var _x2 = S; _x2 >= 0; _x2 -= 24) {
              var _wx = cx * S + _x2,
                _width = (Math.asin(.12 + w.sample(_wx, center(_wx) + band * period).wet * .08) * 610 + extra) * factor;
              g.lineTo(_x2, bound(center(_wx) + band * period - cy * S + _width));
            }
            g.close();
            g.fill();
          };
          for (var band = lo; band <= hi; band++) {
            var frost = Math.max(w.freeze, w.sample(cx * S + 190, center(cx * S + 190) + band * period).biome === 'snow' ? 1 : 0);
            river(band, 7, 1, frost > .5 ? rgb(201, 221, 224) : rgb(182, 184, 137));
            river(band, 0, 1, frost > .01 ? rgb(168, 208, 222) : rgb(58, 126, 144));
            if (frost > .01 && frost < .99) river(band, 0, 1 - frost, rgb(58, 126, 144));
          }
          for (var i = 0; i < 24; i++) {
            var _x3 = hash(cx * 29 + i, cy, seed) * S,
              _y = hash(cx, cy * 31 + i, seed + 2) * S,
              t = w.sample(cx * S + _x3, cy * S + _y);
            if (!t.water) continue;
            g.strokeColor = t.ice ? rgb(102, 151, 175, 90) : rgb(187, 224, 220, 80);
            g.lineWidth = 1;
            g.moveTo(_x3 - 13, _y);
            g.lineTo(_x3 + 9, _y + 3);
            g.lineTo(_x3 + 25, _y);
            if (t.ice) {
              g.moveTo(_x3 + 9, _y + 3);
              g.lineTo(_x3 + 5, _y + 23);
            }
            g.stroke();
          }

          // Seeded decoration stays in place when revisiting a chunk; it never grows with travel.
          for (var _i = 0; _i < 18; _i++) {
            var _x4 = 40 + hash(cx * 31 + _i, cy, seed) * (S - 80),
              _y2 = 22 + hash(cx, cy * 37 + _i, seed + 1) * (S - 102),
              _s = w.sample(cx * S + _x4, cy * S + _y2),
              r = hash(cx + _i, cy - _i, seed + 2);
            if (_s.water) {
              if (_s.ice && r > .6) {
                g.fillColor = rgb(199, 236, 245, 210);
                g.moveTo(_x4 - 7, _y2);
                g.lineTo(_x4, _y2 + 26);
                g.lineTo(_x4 + 8, _y2 + 3);
                g.close();
                g.fill();
              }
              continue;
            }
            if (r > .82) {
              g.fillColor = rgb(38, 62, 53, 45);
              g.ellipse(_x4 + 5, _y2 - 8, 32, 12);
              g.fill();
              g.fillColor = rgb(103, 91, 70);
              g.roundRect(_x4 - 3, _y2 - 3, 7, 30, 3);
              g.fill();
              var _snow = _s.biome === 'snow' || w.freeze > .5;
              for (var j = 0; j < 3; j++) {
                g.fillColor = _snow ? rgb(185 + j * 20, 205 + j * 15, 206 + j * 13) : rgb(51 + j * 14, 100 + j * 14, 70 + j * 8);
                g.ellipse(_x4 - 10 + j * 8, _y2 + 22 + j * 12, 25 - j * 4, 21 - j * 3);
                g.fill();
              }
            } else if (r > .65) {
              g.fillColor = _s.biome === 'snow' ? rgb(151, 175, 183) : rgb(109, 123, 111);
              g.moveTo(_x4 - 14, _y2);
              g.lineTo(_x4 - 9, _y2 + 15);
              g.lineTo(_x4 + 5, _y2 + 20);
              g.lineTo(_x4 + 15, _y2 + 7);
              g.lineTo(_x4 + 12, _y2 - 3);
              g.close();
              g.fill();
              g.strokeColor = rgb(218, 224, 206, 140);
              g.moveTo(_x4 - 9, _y2 + 15);
              g.lineTo(_x4 + 5, _y2 + 20);
              g.lineTo(_x4 + 12, _y2 + 8);
              g.stroke();
            } else {
              g.strokeColor = _s.biome === 'snow' ? rgb(153, 180, 183, 110) : rgb(79, 127, 68, 150);
              g.lineWidth = 1.4;
              for (var _j = 0; _j < 4; _j++) {
                g.moveTo(_x4 + _j * 4, _y2);
                g.lineTo(_x4 + _j * 4 - 4, _y2 + 9 + _j % 2 * 5);
              }
              g.stroke();
              if (r < .14 && _s.biome === 'grass') {
                g.fillColor = rgb(235, 221, 171);
                g.circle(_x4 + 3, _y2 + 11, 2.5);
                g.fill();
              }
            }
          }
        };
        _proto.destroy = function destroy() {
          for (var _iterator2 = _createForOfIteratorHelperLoose(this.chunks.values()), _step2; !(_step2 = _iterator2()).done;) {
            var c = _step2.value;
            c.node.destroy();
          }
          this.chunks.clear();
        };
        _createClass(WorldPainter, [{
          key: "count",
          get: function get() {
            return this.chunks.size;
          }
        }]);
        return WorldPainter;
      }());
      cclegacy._RF.pop();
    }
  };
});

(function(r) {
  r('virtual:///prerequisite-imports/main', 'chunks:///_virtual/main'); 
})(function(mid, cid) {
    System.register(mid, [cid], function (_export, _context) {
    return {
        setters: [function(_m) {
            var _exportObj = {};

            for (var _key in _m) {
              if (_key !== "default" && _key !== "__esModule") _exportObj[_key] = _m[_key];
            }
      
            _export(_exportObj);
        }],
        execute: function () { }
    };
    });
});
//# sourceMappingURL=index.js.map