package quest
{
   import battle.IASurvival;
   import com.greensock.TweenMax;
   import com.greensock.easing.Linear;
   import core.Base;
   import core.BuildingReference;
   import core.Constants;
   import core.Language;
   import core.MapInitializer;
   import core.Utils;
   import core.isoengine.IsoElement;
   import core.isoengine.IsoFightingElement;
   import core.isoengine.IsoInteractiveElement;
   import core.isoengine.IsoUnit;
   import core.isoengine.events.IsoDamageEvent;
   import core.statics.*;
   import flash.events.Event;
   import flash.events.TimerEvent;
   import flash.geom.Point;
   import flash.text.TextField;
   import flash.text.TextFieldAutoSize;
   import flash.utils.Timer;
   import managers.ImageManager;
   import managers.images.ImageManagerResource;
   import popups.PopupSurvival;
   import utils.TextFieldUtil;
   
   public class QuestSurvival implements QuestInterface
   {
      
      protected var eRelic:IsoInteractiveElement;
      
      protected var tTimerEnd:Timer;
      
      protected var _difficulty:int;
      
      protected var secondsSurvival:int = 0;
      
      protected var theTimerSurvival:Timer;
      
      protected var theTimerEnemies:Timer;
      
      protected var currentSpawnPosition:int = 0;
      
      protected var currentSpawn:int = 0;
      
      protected var theRelicConstantID:uint;
      
      protected var arrSubcatFuncNeutrals:Array;
      
      protected var arrSubcatFuncPlayerSelf:Array;
      
      protected var arrEnemiesDefinition:Array;
      
      protected var arrPositionsDefinition:Array;
      
      protected var currentEnemiesCount:int = 0;
      
      protected var killedEnemiesCount:int = 0;
      
      protected var theTimerInAttack:Timer;
      
      protected var currentArrEnemiesDefinition:int = 0;
      
      protected var waitingForBoss:Boolean = false;
      
      protected var arrBossKilled:Array;
      
      protected var bossCount:int = 0;
      
      protected var bossWeaves:int = 0;
      
      protected const MAX_BOSS_WEAVES:int = 2;
      
      protected const MAX_KAMIKAZES:int = 80;
      
      protected const MIN_KAMIKAZES_TO_GO_ON:int = 30;
      
      protected const TIME_TO_WAIT_AFTER_BOSS:int = 5000;
      
      protected const NUM_UNITS_WEAVE_WHILE_BOSS:int = 5;
      
      public var TYPE_ID:String = "";
      
      protected var itemsPrize:Object;
      
      protected var QUEST_NUM:int;
      
      public function QuestSurvival()
      {
         super();
         this.createArrayEnemyIds();
         this.theRelicConstantID = Constants.ID_BUILDING_RELIC;
         this.arrSubcatFuncNeutrals = [Constants.SUBCATFUNC_ACTIVATOR,Constants.SUBCATFUNC_BUILDING_DECO,Constants.SUBCATFUNC_BUILDING_TOWER,Constants.SUBCATFUNC_BUILDING_WALL,Constants.SUBCATFUNC_BUILDING_WONDER];
         this.arrSubcatFuncPlayerSelf = [];
         this.arrPositionsDefinition = new Array(new Point(5,95),new Point(95,5),new Point(95,95),new Point(5,5),new Point(50,95),new Point(95,50),new Point(50,5),new Point(5,50));
         this.theTimerSurvival = new Timer(1000,0);
         this.theTimerSurvival.addEventListener(TimerEvent.TIMER,this.onTimerSurvival);
         this.theTimerEnemies = new Timer(1000,0);
         this.theTimerEnemies.addEventListener(TimerEvent.TIMER,this.onTimerEnemies);
         this.theTimerInAttack = new Timer(5000,0);
         this.theTimerInAttack.addEventListener(TimerEvent.TIMER,this.onTimerInAttackEnd);
      }
      
      protected function onTimerEnemies(param1:TimerEvent = null) : void
      {
         this.theTimerEnemies.stop();
         this.theTimerEnemies.reset();
         this.spawnEnemies(this.currentSpawn);
      }
      
      protected function onTimerInAttackEnd(param1:TimerEvent = null) : void
      {
         this.theTimerInAttack.stop();
         this.theTimerInAttack.reset();
         Base.Gui.barraAttackArriba.attackedTxt.visible = false;
      }
      
      protected function onTreasureBeingAttacked(param1:IsoDamageEvent) : void
      {
         if(!this.eRelic.bDead)
         {
            TextFieldUtil.setHTML(Base.Gui.barraAttackArriba.attackedTxt,Language.getLiteral(Language.SURVIVAL_BEEN_ATTACKED));
         }
         else
         {
            TextFieldUtil.setHTML(Base.Gui.barraAttackArriba.attackedTxt,Language.getLiteral(Language.SURVIVAL_BEEN_DESTROYED));
         }
         if(this.theTimerInAttack.running)
         {
            this.theTimerInAttack.stop();
            this.theTimerInAttack.reset();
         }
         this.theTimerInAttack.start();
         Base.Gui.barraAttackArriba.attackedTxt.visible = true;
         this.resfreshTreasureInfo();
      }
      
      protected function resfreshTreasureInfo() : void
      {
         var _loc1_:Number = (1 - IsoFightingElement(this.eRelic).iHealth / IsoFightingElement(this.eRelic).maxLife) * Base.Gui.barraAttackArriba.mcVida.barVida.width / Base.Gui.barraAttackArriba.mcVida.barVida.scaleX;
         Base.Gui.barraAttackArriba.mcVida.barVida.barraRoja.width = _loc1_;
         TextFieldUtil.setHTML(Base.Gui.barraAttackArriba.mcVida.txVida,IsoFightingElement(this.eRelic).iHealth + "/" + IsoFightingElement(this.eRelic).maxLife);
      }
      
      protected function loadInitialInfo() : void
      {
         Base.Gui.barraAttackArriba.infoTxt.alpha = 0;
         Base.Gui.barraAttackArriba.infoTxt.mouseEnabled = false;
         TextFieldUtil.setHTML(Base.Gui.barraAttackArriba.infoTxt,"");
         Base.Gui.barraAttackArriba.attackedTxt.visible = false;
         Base.Gui.barraAttackArriba.attackedTxt.autoSize = TextFieldAutoSize.CENTER;
         Base.Gui.barraAttackArriba.mcImageSelected.addChild(ImageManager.instance.getThumbImage(this.eRelic.buildingReference.building.img_name + ".jpg").getRealSizeBitmap(ImageManagerResource.ONLY_ADJUST_SIZE));
         this.resfreshTreasureInfo();
      }
      
      protected function createArrayEnemyIds() : void
      {
         this.arrEnemiesDefinition = new Array();
      }
      
      protected function getEnemyIds() : Array
      {
         var _loc6_:int = 0;
         if(!this.waitingForBoss)
         {
            ++this.currentSpawn;
         }
         var _loc1_:Array = new Array();
         var _loc2_:* = 0;
         var _loc3_:int = 0;
         var _loc4_:Boolean = false;
         _loc2_ = 0;
         while(_loc2_ < this.arrEnemiesDefinition.length)
         {
            if(Utils.between(this.currentSpawn,_loc3_,_loc3_ + this.arrEnemiesDefinition[_loc2_]["spawns"]))
            {
               _loc4_ = true;
               break;
            }
            _loc3_ += this.arrEnemiesDefinition[_loc2_]["spawns"];
            _loc2_++;
         }
         if(!_loc4_)
         {
            _loc2_ = int(this.arrEnemiesDefinition.length - 1);
         }
         this.theTimerEnemies.delay = this.waitingForBoss ? this.arrEnemiesDefinition[_loc2_]["timeUnits"] * 1000 : this.arrEnemiesDefinition[_loc2_]["time"] * 1000;
         if(this.waitingForBoss)
         {
            _loc2_--;
            ++this.bossWeaves;
         }
         if(!this.waitingForBoss)
         {
            this.currentArrEnemiesDefinition = _loc2_;
         }
         var _loc5_:int = 0;
         if(this.arrEnemiesDefinition[_loc2_]["bossStatus"])
         {
            _loc5_ = 0;
            while(_loc5_ < this.arrEnemiesDefinition[_loc2_]["units"].length)
            {
               _loc1_.push(this.arrEnemiesDefinition[_loc2_]["units"][_loc5_]);
               _loc5_++;
            }
            this.waitingForBoss = true;
            this.arrBossKilled = new Array();
            ++this.bossCount;
            this.bossWeaves = 0;
         }
         else
         {
            _loc6_ = this.waitingForBoss ? this.NUM_UNITS_WEAVE_WHILE_BOSS : int(this.arrEnemiesDefinition[_loc2_]["numUnits"]);
            _loc5_ = 0;
            while(_loc5_ < _loc6_)
            {
               _loc1_.push(this.arrEnemiesDefinition[_loc2_]["units"][Math.floor(Math.random() * this.arrEnemiesDefinition[_loc2_]["units"].length)]);
               _loc5_++;
            }
         }
         if(_loc4_ && (!this.waitingForBoss || this.waitingForBoss && this.bossWeaves == 0))
         {
            if(this.waitingForBoss)
            {
               TextFieldUtil.setHTML(Base.Gui.barraAttackArriba.infoTxt,Language.getLiteral(Language.SURVIVAL_BOSS_COMING,[Math.floor((this.currentArrEnemiesDefinition + 1) / 2)]));
            }
            else
            {
               TextFieldUtil.setHTML(Base.Gui.barraAttackArriba.infoTxt,Language.getLiteral(Language.SURVIVAL_WAVE_COMING,[this.currentSpawn - Math.floor((this.currentArrEnemiesDefinition + 1) / 2)]));
            }
            this.animInfoTxt();
         }
         return _loc1_;
      }
      
      protected function animInfoTxt() : void
      {
         TweenMax.to(Base.Gui.barraAttackArriba.infoTxt,0.8,{
            "autoAlpha":0.8,
            "ease":Linear.easeNone
         });
         TweenMax.to(Base.Gui.barraAttackArriba.infoTxt,0.8,{
            "delay":0.8,
            "autoAlpha":0.2,
            "ease":Linear.easeNone
         });
         TweenMax.to(Base.Gui.barraAttackArriba.infoTxt,0.8,{
            "delay":1.6,
            "autoAlpha":0.8,
            "ease":Linear.easeNone
         });
         TweenMax.to(Base.Gui.barraAttackArriba.infoTxt,0.8,{
            "delay":2.4,
            "autoAlpha":0.2,
            "ease":Linear.easeNone
         });
         TweenMax.to(Base.Gui.barraAttackArriba.infoTxt,0.8,{
            "delay":3.2,
            "autoAlpha":0.8,
            "ease":Linear.easeNone
         });
         TweenMax.to(Base.Gui.barraAttackArriba.infoTxt,0.8,{
            "delay":4,
            "autoAlpha":0,
            "ease":Linear.easeNone
         });
      }
      
      protected function getEnemiesPoint() : Point
      {
         var _loc1_:Number = Math.floor(Math.random() * this.arrPositionsDefinition.length);
         while(_loc1_ == this.currentSpawnPosition)
         {
            _loc1_ = Math.floor(Math.random() * this.arrPositionsDefinition.length);
         }
         this.currentSpawnPosition = _loc1_;
         return this.arrPositionsDefinition[this.currentSpawnPosition];
      }
      
      protected function spawnEnemies(param1:int) : void
      {
         var _loc6_:int = 0;
         var _loc7_:Object = null;
         var _loc8_:int = 0;
         var _loc9_:IsoElement = null;
         if(this.eRelic == null || this.waitingForBoss && this.bossWeaves == this.MAX_BOSS_WEAVES || this.currentArrEnemiesDefinition >= this.arrEnemiesDefinition.length - 1 && this.currentEnemiesCount >= this.MAX_KAMIKAZES)
         {
            return;
         }
         var _loc2_:Boolean = this.waitingForBoss;
         var _loc3_:Array = this.getEnemyIds();
         var _loc4_:Point = this.getEnemiesPoint();
         var _loc5_:int = 0;
         while(_loc5_ < (_loc2_ || this.currentArrEnemiesDefinition >= this.arrEnemiesDefinition.length - 1 ? this.arrPositionsDefinition.length : 1))
         {
            if(_loc2_ || this.currentArrEnemiesDefinition >= this.arrEnemiesDefinition.length - 1)
            {
               _loc4_ = this.arrPositionsDefinition[_loc5_];
            }
            _loc6_ = 0;
            while(_loc6_ < _loc3_.length)
            {
               if(!_loc2_ && this.waitingForBoss)
               {
                  _loc4_ = this.getEnemiesPoint();
               }
               _loc7_ = Base.Iso.encontrarTileProximaLibre(_loc4_.x,_loc4_.y,true);
               _loc8_ = int(_loc3_[_loc6_]);
               _loc9_ = MapInitializer.SpawnIdXY(_loc8_,_loc7_.tx,_loc7_.ty,Constants.PLAYER_ENEMY,false);
               if(_loc9_ != null && _loc9_ is IsoUnit)
               {
                  IsoUnit(_loc9_).iaIA = new IASurvival(IsoUnit(_loc9_),this.eRelic,!_loc2_ && this.waitingForBoss);
                  IsoUnit(_loc9_).canBeConverted = false;
                  if(!_loc2_ && this.waitingForBoss)
                  {
                     IsoUnit(_loc9_).canBeElectrocuted = false;
                     IsoUnit(_loc9_).canBeFrozen = false;
                     IsoUnit(_loc9_).canBeSwallowed = false;
                     IsoUnit(_loc9_).uiSpeed = 2;
                  }
               }
               ++this.currentEnemiesCount;
               _loc6_++;
            }
            _loc5_++;
         }
         this.theTimerEnemies.start();
      }
      
      public function setText(param1:String) : void
      {
         TextFieldUtil.setHTML(TextField(Base.Gui.barraAttackArriba.goldGained),param1);
      }
      
      public function updateKilledEnemiesCounter() : void
      {
         TextFieldUtil.setHTML(TextField(Base.Gui.barraAttackArriba.xpGained),this.killedEnemiesCount.toString());
      }
      
      protected function onTimerSurvival(param1:TimerEvent) : void
      {
         if(!Base.Main.bGamePaused)
         {
            ++this.secondsSurvival;
         }
         this.setText(Utils.secondsToTimeString(this.secondsSurvival));
      }
      
      public function prepareInit() : void
      {
         Base.Gui.assaultUpdate(Quest.iGoldGained,Quest.iXPGained);
         Quest.setPlayerUnits(Base.Iso.getCurrentArmy());
      }
      
      public function elementKilled(param1:IsoFightingElement) : Array
      {
         var _loc3_:int = 0;
         var _loc2_:Boolean = false;
         if(param1.PlayerID == Constants.PLAYER_ENEMY)
         {
            --this.currentEnemiesCount;
            ++this.killedEnemiesCount;
            this.updateKilledEnemiesCounter();
            if(this.waitingForBoss)
            {
               _loc3_ = 0;
               while(_loc3_ < this.arrEnemiesDefinition[this.currentArrEnemiesDefinition]["units"].length)
               {
                  if(this.arrEnemiesDefinition[this.currentArrEnemiesDefinition]["units"][_loc3_] == param1.iID)
                  {
                     this.arrBossKilled.push(this.arrEnemiesDefinition[this.currentArrEnemiesDefinition]["units"][_loc3_]);
                     break;
                  }
                  _loc3_++;
               }
               if(this.arrBossKilled.length == this.arrEnemiesDefinition[this.currentArrEnemiesDefinition]["units"].length)
               {
                  this.waitingForBoss = false;
                  if(this.theTimerEnemies != null)
                  {
                     this.theTimerEnemies.delay = this.TIME_TO_WAIT_AFTER_BOSS;
                     this.theTimerEnemies.start();
                  }
                  _loc2_ = true;
               }
            }
         }
         if((this.currentEnemiesCount == 0 || this.currentArrEnemiesDefinition >= this.arrEnemiesDefinition.length - 1 && this.currentEnemiesCount < this.MIN_KAMIKAZES_TO_GO_ON) && !_loc2_)
         {
            this.onTimerEnemies();
         }
         return [0,0];
      }
      
      public function mapLoaded() : void
      {
         var _loc1_:BuildingReference = null;
         var _loc2_:int = 0;
         var _loc3_:IsoElement = null;
         var _loc4_:int = 0;
         _loc2_ = int(Base.Main.buildingArray.length);
         var _loc5_:int = 0;
         while(_loc5_ < _loc2_)
         {
            _loc1_ = Base.Main.buildingArray[_loc5_];
            if(_loc1_ != null && _loc1_.mc != null)
            {
               _loc3_ = _loc1_.mc;
               _loc4_ = _loc1_.building.subcat_functional;
               if(Utils.inArray(_loc4_,this.arrSubcatFuncNeutrals))
               {
                  _loc3_.PlayerID = Constants.PLAYER_NEUTRAL;
               }
               else if(Utils.inArray(_loc4_,this.arrSubcatFuncPlayerSelf))
               {
                  _loc3_.PlayerID = Constants.PLAYER_SELF;
               }
               if(_loc3_.buildingReference.building.id == this.theRelicConstantID)
               {
                  this.eRelic = IsoInteractiveElement(_loc3_);
                  this.eRelic.addEventListener(IsoFightingElement.EVT_DEAD,this.onTreasureDestroyed);
                  this.eRelic.addEventListener(IsoFightingElement.EVT_BEING_ATTACKED,this.onTreasureBeingAttacked);
                  _loc3_.PlayerID = Constants.PLAYER_SELF;
               }
            }
            _loc5_++;
         }
         this.loadInitialInfo();
      }
      
      protected function onTreasureDestroyed(param1:Event) : void
      {
         this.eRelic.removeEventListener(IsoFightingElement.EVT_BEING_ATTACKED,this.onTreasureBeingAttacked);
         this.eRelic.removeEventListener(IsoFightingElement.EVT_DEAD,this.onTreasureDestroyed);
         this.resfreshTreasureInfo();
         this.eRelic = null;
         TextFieldUtil.setHTML(Base.Gui.barraAttackArriba.attackedTxt,Language.getLiteral(Language.SURVIVAL_BEEN_DESTROYED));
         TweenMax.killChildTweensOf(Base.Gui.barraAttackArriba);
         Quest.bPlayerWinner = false;
         this.prepareQuestEnd(3);
      }
      
      public function reset() : void
      {
         if(this.theTimerEnemies != null)
         {
            this.theTimerEnemies.stop();
            this.theTimerEnemies.removeEventListener(TimerEvent.TIMER,this.onTimerEnemies);
            this.theTimerEnemies = null;
         }
         if(this.theTimerSurvival != null)
         {
            this.theTimerSurvival.stop();
            this.theTimerSurvival.removeEventListener(TimerEvent.TIMER,this.onTimerSurvival);
            this.theTimerSurvival = null;
         }
         if(this.theTimerInAttack != null)
         {
            this.theTimerInAttack.stop();
            this.theTimerInAttack.removeEventListener(TimerEvent.TIMER,this.onTimerInAttackEnd);
            this.theTimerInAttack = null;
         }
         if(this.tTimerEnd != null)
         {
            this.tTimerEnd.stop();
            this.tTimerEnd.removeEventListener(TimerEvent.TIMER,Quest.end);
            this.tTimerEnd = null;
         }
      }
      
      protected function prepareQuestEnd(param1:int) : void
      {
         this.reset();
         this.tTimerEnd = new Timer(param1 * 1000);
         this.tTimerEnd.addEventListener(TimerEvent.TIMER,Quest.end);
         this.tTimerEnd.start();
      }
      
      public function elementCollected(param1:IsoElement) : void
      {
      }
      
      public function get reward() : Object
      {
         var _loc3_:int = 0;
         var _loc1_:Array = PopupSurvival.themeUnits[this.QUEST_NUM];
         var _loc2_:Object = null;
         if(this.secondsSurvival > _loc1_[0].time * 60)
         {
            _loc3_ = 0;
            while(_loc3_ < _loc1_.length)
            {
               if(this.secondsSurvival < _loc1_[_loc3_].time * 60)
               {
                  break;
               }
               _loc2_ = _loc1_[_loc3_].unit;
               _loc3_++;
            }
         }
         if(_loc2_ == null)
         {
            this.itemsPrize = null;
         }
         else
         {
            this.itemsPrize = new Object();
            this.itemsPrize[_loc2_] = 1;
         }
         return this.itemsPrize;
      }
      
      public function end(param1:Event = null) : void
      {
         this.reset();
         Base.Main.bGamePaused = true;
         Base.PopUp.openPopupSurvivalResults(this.TYPE_ID,this.secondsSurvival,this.reward);
      }
      
      public function sendResults() : void
      {
      }
      
      public function getTerrainTileId() : int
      {
         return Constants.ID_LAND_DESIERTO;
      }
      
      public function getWaterTileId() : int
      {
         return 5;
      }
      
      public function getInitTile() : Object
      {
         return {
            "tx":50,
            "ty":50
         };
      }
      
      public function getTileIdForMapPosition(param1:int) : int
      {
         return this.arr[param1];
      }
      
      protected function get arr() : Array
      {
         return [10,6,6,6,11,8,3,3,3,9,8,3,3,3,9,8,3,3,3,9,12,7,7,7,13];
      }
      
      public function getFreeUnits() : Array
      {
         return new Array();
      }
      
      public function getRecoveredUnitsPercentage() : int
      {
         return 0;
      }
      
      public function set difficulty(param1:int) : void
      {
         this._difficulty = param1;
      }
      
      public function start() : void
      {
         Base.Main.enableMap();
         Base.Main.bGamePaused = false;
         this.theTimerSurvival.start();
         this.spawnEnemies(this.currentSpawn);
      }
      
      public function get difficulty() : int
      {
         return this._difficulty;
      }
      
      public function get isHardcoreQuest() : Boolean
      {
         return false;
      }
   }
}

