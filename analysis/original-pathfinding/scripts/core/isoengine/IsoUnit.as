package core.isoengine
{
   import battle.*;
   import battle.projectiles.ProjectileDefinition;
   import caurina.transitions.Tweener;
   import com.greensock.*;
   import com.socialpoint.debug.*;
   import core.*;
   import core.isoengine.delegates.LimitDelegate;
   import core.isoengine.events.IsoElementEvent;
   import core.magic.MagicSpell;
   import core.statics.*;
   import flash.display.*;
   import flash.events.Event;
   import flash.events.TimerEvent;
   import flash.filters.*;
   import flash.geom.Point;
   import flash.text.*;
   import flash.utils.*;
   import managers.SoundManager;
   import org.osflash.signals.Signal;
   import popups.PopupDragonTaming;
   import quest.*;
   import utils.ElementsManager;
   import utils.TextFieldUtil;
   
   public class IsoUnit extends IsoFightingElement
   {
      
      public static const ENTER_TILE:String = "enter_tile";
      
      public static const DESTINATION_REACHED:String = "destination_reached";
      
      private static const SM_ENLARGE_ID:String = "enlarge";
      
      private static const SM_ENLARGE:StatsModifier = new DefaultStatsModifier(1.5,1);
      
      public static const HERO_UNITS:Array = [Constants.ID_UNIT_MERLIN,Constants.ID_UNIT_WALLACE,Constants.ID_UNIT_VALKIRIA,Constants.ID_UNIT_THOR,Constants.ID_UNIT_HIGHELF];
      
      public static const DIZZY_STARS_YELLOW:String = "yellow";
      
      public static const DIZZY_STARS_WHITE:String = "white";
      
      Tweener.registerTransition("jump",jump);
      
      public var uiSpeed:uint;
      
      public var vPath:Vector.<Object>;
      
      public var nextPathX:Number;
      
      public var nextPathY:Number;
      
      public var previousPathX:Number;
      
      public var previousPathY:Number;
      
      public var bMoving:Boolean;
      
      public var bMovingToDoAction:Boolean;
      
      public var bHarvesting:Boolean;
      
      public var bRepairing:Boolean;
      
      public var bGoingToRepairing:Boolean;
      
      private var _iAnimation:int;
      
      public var updateIAnimation:Boolean;
      
      public var mcBubbleSpeech:MovieClip;
      
      public var tTimerSpeech:Timer;
      
      public var iPopulationCount:int;
      
      public var iLastPosSentToServerX:int;
      
      public var iLastPosSentToServerY:int;
      
      public var iLastExplicitMoveX:int;
      
      public var iLastExplicitMoveY:int;
      
      public var iOriginTx:int;
      
      public var iOriginTy:int;
      
      public var eContainer:IsoBuilding;
      
      public var sqSquad:Squad;
      
      public var sigFinishedPushInAir:Signal;
      
      public var sigFinishedAbsorb:Signal;
      
      public var sigFinishedAbsorbAndDrop:Signal;
      
      public var myMove:Array = [0,0];
      
      private var _aNodes:Array;
      
      public var currentDirection:int = -1;
      
      public var iaIA:IA;
      
      public var unitReposicionada:Boolean = false;
      
      public var unitReAtacando:Boolean = false;
      
      public var timerReposition:Timer;
      
      public var timerReAttacking:Timer;
      
      public var bCasEspecialAStar:Boolean = false;
      
      public var bSpecialUnit:Boolean = false;
      
      public var numFramesAttacking:int = 0;
      
      public var arFramesSpecialAttackingInterval:Array;
      
      public var arFramesSpecialAttackingDuration:Array;
      
      public var lastSpecialAttack:int = 0;
      
      private var bIncapacitated_:Boolean;
      
      public var landingTx:int;
      
      public var landingTy:int;
      
      public var mcShadow:MovieClip;
      
      public var golemSpecialTx:int;
      
      public var golemSpecialTy:int;
      
      public var DAMAGE_SPECIAL_GOLEM:int = 50;
      
      public var arNextResources:Array;
      
      public var bIsCenterMapUnit:Boolean = false;
      
      public var ajusteX:Boolean = false;
      
      public var ajusteY:Boolean = false;
      
      public var specialStatus:int = 0;
      
      public var unitsConverted:int = 0;
      
      public var convertedUnit:Boolean;
      
      public var autoNextResources:Boolean = false;
      
      public var canBeConverted:Boolean = true;
      
      public var canBeSwallowed:Boolean = true;
      
      public var canBeIncinerated:Boolean = true;
      
      public var canBePoisoned:Boolean = true;
      
      public var canBePushedInAir:Boolean = true;
      
      public var isIncinerating:Boolean = false;
      
      public var isDizzy:Boolean = false;
      
      public var isConfused:Boolean = false;
      
      private var isPoisoned:Boolean = false;
      
      private var isEnlarged:Boolean = false;
      
      private var isAttitudeConverted:Boolean = false;
      
      public var isPetrified:Boolean = false;
      
      public var sigFinishedIncinerate:Signal;
      
      private var FireUnitMC:ExternalClass;
      
      private var PoisonUnitMC:ExternalClass;
      
      public var tProjectil:Timer;
      
      private var projectileDelay:int = 0;
      
      public var flying:Boolean = false;
      
      public var spell:MagicSpell = null;
      
      public var minionsAlive:int;
      
      public var evitarAtaqueEspecial:Boolean = false;
      
      private var specialCoolingDown:Boolean = false;
      
      private var pushInAirTime:Number;
      
      private var pushInAirScaleTo:Number;
      
      private var pushInAirTimer:Timer;
      
      public var animationLocked:Boolean = false;
      
      private const MAX_HEALTH_TO_CAN_BE_SWALLOWED:int = 500;
      
      private const MAX_HEALTH_TO_CAN_BE_CONVERTED:int = 500;
      
      public var tAlive:Timer;
      
      public var soulEaten:Boolean = false;
      
      public var bAttracted:Boolean = false;
      
      public var isTransformedUnit:Boolean = false;
      
      private var unitTransformationTimer:Timer = null;
      
      protected var _unitTransformationData:Object = null;
      
      private var _unitTransformSecondCounter:int = 0;
      
      private var _unitTransformationMaxInterval:int = 0;
      
      public var sigFoundProjFrame:Signal;
      
      public var sigReachedProjEnd:Signal;
      
      private var timedProjType:int;
      
      private var timedDmgMultiplier:Number;
      
      private var timedStormCords:Array;
      
      private var timedStormTimer:Timer;
      
      private var sigPushInAirEnd:Signal = new Signal(IsoUnit);
      
      protected var timedStormCounter:int = 0;
      
      private var timedStormCallBack:Function;
      
      private var stormParticleColorMatrix:Array;
      
      private var stormHitRange:int;
      
      private var lastTargerElement:IsoFightingElement = null;
      
      public var sigOnDirectionalHit:Signal = new Signal(IsoUnit);
      
      private var isColorConverted:Boolean = false;
      
      public function IsoUnit(param1:int = 0, param2:int = 0, param3:BuildingReference = null, param4:int = 1)
      {
         var _loc5_:Object = null;
         super(param1,param2,param3,param4);
         _loc5_ = Utils.TileToPixel(param3.tx,param3.ty);
         this.x = _loc5_.x;
         this.y = _loc5_.y;
         this.iLastPosSentToServerX = param3.tx;
         this.iLastPosSentToServerY = param3.ty;
         this.iLastExplicitMoveX = param3.tx;
         this.iLastExplicitMoveY = param3.ty;
         this.iOriginTx = param3.tx;
         this.iOriginTy = param3.ty;
         this.flying = param3.building.flying;
         this.vPath = new Vector.<Object>();
         this.nextPathX = 0;
         this.nextPathY = 0;
         this.previousPathX = 0;
         this.previousPathY = 0;
         this.bMoving = false;
         this.bMovingToDoAction = false;
         this.bHarvesting = false;
         this.bRepairing = false;
         this.bGoingToRepairing = false;
         this.iAnimation = Constants.ANIMATION_IDLE;
         this.eContainer = null;
         this.convertedUnit = false;
         this.updateIAnimation = true;
         this.minionsAlive = 0;
         this.mcBubbleSpeech = new BS_MC();
         TextFieldUtil.setHTML(this.mcBubbleSpeech.sentence.text,"");
         this.mcBubbleSpeech.sentence.text.wordWrap = false;
         this.mcBubbleSpeech.visible = false;
         this.addChild(this.mcBubbleSpeech);
         this.tTimerSpeech = new Timer(Config.TIMER_SPEECH_ACTIVE);
         this.tTimerSpeech.addEventListener(TimerEvent.TIMER,this.onTimerSpeech);
         this.FireUnitMC = ExternalClass.get("FireUnitMC",getDefinitionByName("mcBuidaMC") as Class);
         this.PoisonUnitMC = ExternalClass.get("PoisonUnitMC",getDefinitionByName("mcBuidaMC") as Class);
         if(this.buildingReference.building.id == Constants.ID_UNIT_BOSS_ROCKDRILLER)
         {
            this.iaIA = new IARockdriller(this);
         }
         else if(this.buildingReference.building.id == Constants.ID_UNIT_SANDDRILLER)
         {
            this.iaIA = new IASandDriller(this);
         }
         else if(this.buildingReference.building.id == Constants.ID_UNIT_BOSS_DRAGON)
         {
            this.iaIA = new IADragon(this);
         }
         else if(this.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_BOSS || this.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_BOSS_ADD)
         {
            this.iaIA = new BossIA(this);
         }
         else if(this.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_PET)
         {
            this.iaIA = new IAPet(this);
         }
         else
         {
            this.iaIA = new IA(this);
         }
         this.arNextResources = new Array();
         this.aNodes = new Array();
         this.sqSquad = null;
         this.bIncapacitated_ = false;
         this.mcShadow = null;
         this.iPopulationCount = param3.building.population;
         this.flying = param3.building.flying == "1";
         var _loc6_:Array = [4,5,8];
         this.currentDirection = _loc6_[Math.floor(Math.random() * _loc6_.length)];
         this.updateAnimation();
         this.timerReposition = new Timer(Config.TIMER_REPOSITION);
         this.timerReposition.addEventListener(TimerEvent.TIMER,this.onTimerReposition);
         this.timerReAttacking = new Timer(Config.TIMER_REATACAR);
         this.timerReAttacking.addEventListener(TimerEvent.TIMER,this.onTimerReAttacking);
         if(Base.Main.gameMode == Constants.GAME_MODE_ASSAULT && !Base.Main.bModeQuest && !Base.Main.bModeSpy && this.PlayerID == Constants.PLAYER_ENEMY)
         {
            if(this.uiAttack > 0)
            {
               Assault.iaDefender.add(IsoUnit(this));
            }
         }
         this.checkUnitSpecial();
         if(this.buildingReference.building.id == Constants.ID_UNIT_SHIP || this.buildingReference.building.id == Constants.ID_UNIT_BOAT || this.buildingReference.building.id == Constants.ID_UNIT_ZEPPELIN)
         {
            this.bIsCenterMapUnit = true;
         }
         else if(this.buildingReference.building.id == Constants.ID_UNIT_EAGLE)
         {
            if(Base.Iso.eEagles != null)
            {
               switch(Base.Iso.eEagles.iID)
               {
                  case Constants.ID_BUILDING_EAGLE_1:
                     this.maxLife = Config.HEALTH_SPY_EAGLES[0];
                     break;
                  case Constants.ID_BUILDING_EAGLE_2:
                     this.maxLife = Config.HEALTH_SPY_EAGLES[1];
                     break;
                  case Constants.ID_BUILDING_EAGLE_3:
                     this.maxLife = Config.HEALTH_SPY_EAGLES[2];
                     break;
                  case Constants.ID_BUILDING_EAGLE_4:
                     this.maxLife = Config.HEALTH_SPY_EAGLES[3];
               }
               this.iHealth = this.maxLife;
               updateVida();
            }
            this.bIsCenterMapUnit = true;
         }
         if(this.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_PEASANT)
         {
            Base.Iso.updateVillagerAbilities(this);
         }
         if(this.iHealth >= this.MAX_HEALTH_TO_CAN_BE_SWALLOWED)
         {
            this.canBeSwallowed = false;
         }
         if(this.iHealth >= this.MAX_HEALTH_TO_CAN_BE_CONVERTED)
         {
            this.canBeConverted = false;
         }
         this.sigFinishedIncinerate = new Signal(IsoUnit);
      }
      
      public static function directionFrame(param1:int) : int
      {
         return param1 > Constants.ORIENTATION_DOWN ? int(param1 - 4) : param1;
      }
      
      public static function directionScaleX(param1:int) : Number
      {
         return param1 > Constants.ORIENTATION_DOWN ? -1 : 1;
      }
      
      public static function jump(param1:Number, param2:Number, param3:Number, param4:Number, param5:Object = null) : Number
      {
         var _loc6_:Number = param1 / param4;
         var _loc7_:Number = param5.height * 4 * _loc6_ * (1 - _loc6_);
         _loc7_ = _loc7_ + _loc6_ * param3;
         return _loc7_ + param2;
      }
      
      public function set unitTransformationData(param1:Object) : void
      {
         this._unitTransformationData = param1;
         this._unitTransformationMaxInterval = param1.seconds;
         if(this.unitTransformationTimer != null)
         {
            this.unitTransformationTimer.removeEventListener(TimerEvent.TIMER,this.transformUnit);
            this.unitTransformationTimer.stop();
         }
         this.unitTransformationTimer = new Timer(1000);
         this.unitTransformationTimer.addEventListener(TimerEvent.TIMER,this.transformUnit);
         this.unitTransformationTimer.start();
      }
      
      public function checkUnitSpecial() : void
      {
         if(delegate != null)
         {
            this.bSpecialUnit = delegate.namespace1::bSpecialUnit;
            this.arFramesSpecialAttackingDuration = delegate.namespace1::arFramesSpecialAttackingDuration;
            this.arFramesSpecialAttackingInterval = delegate.namespace1::arFramesSpecialAttackingInterval;
            this.projectileDelay = delegate.namespace1::projectileDelay;
         }
         switch(this.buildingReference.building.id)
         {
            case Constants.ID_UNIT_ELEPHANT:
            case Constants.ID_UNIT_ELEPHANT_BLACK:
            case Constants.ID_UNIT_IF_HALBERDIER:
            case Constants.ID_UNIT_IF_HALBERDIER_EVIL:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [105];
               this.arFramesSpecialAttackingDuration = [70];
               break;
            case Constants.ID_UNIT_IF_WARRIOR2:
            case Constants.ID_UNIT_IF_WARRIOR2_EVIL:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [105];
               this.arFramesSpecialAttackingDuration = [70];
               break;
            case Constants.ID_UNIT_IF_WARRIOR:
            case Constants.ID_UNIT_IF_WARRIOR_EVIL:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [105];
               this.arFramesSpecialAttackingDuration = [70];
               break;
            case Constants.ID_UNIT_IF_ARCHER:
            case Constants.ID_UNIT_IF_ARCHER_EVIL:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [100];
               this.arFramesSpecialAttackingDuration = [60];
               break;
            case Constants.ID_UNIT_IF_KNIGHT:
            case Constants.ID_UNIT_IF_KNIGHT_EVIL:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [105];
               this.arFramesSpecialAttackingDuration = [70];
               break;
            case Constants.ID_UNIT_JUGGERNAUT:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [105,105];
               this.arFramesSpecialAttackingDuration = [45,70];
               break;
            case Constants.ID_UNIT_XENA:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [60];
               this.arFramesSpecialAttackingDuration = [60];
               break;
            case Constants.ID_UNIT_ARTHUR:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [60];
               this.arFramesSpecialAttackingDuration = [60];
               break;
            case Constants.ID_UNIT_EL_DRUID:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [0];
               this.arFramesSpecialAttackingDuration = [30];
               break;
            case Constants.ID_UNIT_KING:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [60];
               this.arFramesSpecialAttackingDuration = [60];
               break;
            case Constants.ID_UNIT_VALKIRIA:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [70];
               this.arFramesSpecialAttackingDuration = [70];
               break;
            case Constants.ID_UNIT_WALLACE:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [140];
               this.arFramesSpecialAttackingDuration = [100];
               break;
            case Constants.ID_UNIT_THOR:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [105];
               this.arFramesSpecialAttackingDuration = [140];
               break;
            case Constants.ID_UNIT_HIGHELF:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [210];
               this.arFramesSpecialAttackingDuration = [70];
               break;
            case Constants.ID_UNIT_ANUBIS_AVATAR_EVIL:
            case Constants.ID_UNIT_EG_WARRIOR1:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [210];
               this.arFramesSpecialAttackingDuration = [30];
               break;
            case Constants.ID_UNIT_ARCHER_5:
            case Constants.ID_UNIT_FOOTMAN_5:
            case Constants.ID_UNIT_MOUNTED_5:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [120];
               this.arFramesSpecialAttackingDuration = [30];
               break;
            case Constants.ID_UNIT_EL_TIGER:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [120];
               this.arFramesSpecialAttackingDuration = [60];
               break;
            case Constants.ID_UNIT_EL_ROYAL:
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [120];
               this.arFramesSpecialAttackingDuration = [30];
               break;
            case Constants.ID_UNIT_MERLIN_RED:
            case Constants.ID_UNIT_MERLIN_RED_EVIL:
               this.preloadSpell(Constants.SPELL_FIRE_RAIN);
               this.bSpecialUnit = true;
               this.arFramesSpecialAttackingInterval = [140];
               this.arFramesSpecialAttackingDuration = [100];
         }
      }
      
      public function hasMovedSinceLastServerUpdate() : Boolean
      {
         if(this.iLastExplicitMoveX != this.iLastPosSentToServerX || this.iLastExplicitMoveY != this.iLastPosSentToServerY)
         {
            return true;
         }
         return false;
      }
      
      public function isIdle() : Boolean
      {
         return !this.bMoving && !this.bMovingToDoAction && !this.bAttacking;
      }
      
      override public function Update(param1:uint) : void
      {
         super.Update(param1);
         var _loc2_:Boolean = param1 % 61 == 0;
         var _loc3_:Boolean = (param1 + iDelayAttack) % 5 == 0;
         var _loc4_:Boolean = param1 % 2 == 0;
         if(_loc2_)
         {
            this.updateGarbageCollector();
         }
         if(!this.bDead)
         {
            if(_loc2_)
            {
               if(this.graphicInitialized)
               {
                  this.iaIA.Update(param1);
               }
               if(Boolean(spriteBelow) && param1 > spriteBelowFrame + 60)
               {
                  spriteBelow = null;
               }
            }
            if(this.bAttacking && _loc3_ && !this.Incapacitated)
            {
               this.updateAttack(param1);
            }
            this.updateMove();
         }
         if(_loc4_)
         {
            this.updateDirection();
         }
         if(this.frameParticleAttack > 0)
         {
            --this.frameParticleAttack;
         }
      }
      
      public function updateGarbageCollector() : void
      {
         var _loc1_:int = 0;
         var _loc2_:Object = null;
         var _loc3_:Object = null;
         var _loc4_:Object = null;
         if(this.TargetElement != null)
         {
            if(this.TargetElement.PlayerID != this.PlayerID && this.TargetElement.PlayerID != Constants.PLAYER_NEUTRAL)
            {
               this.bAttacking = true;
            }
            if(this.bRepairing)
            {
               if(IsoBuilding(this.TargetElement).iHealth < IsoBuilding(this.TargetElement).buildingReference.building.life)
               {
                  IsoBuilding(this.TargetElement).updateRepair();
               }
               else
               {
                  Base.Iso.dispatchEvent(new IsoElementEvent(IsoEngine.BUILDING_REPAIRED,this.TargetElement));
                  this.bRepairing = false;
                  this.TargetElement = null;
               }
            }
            else if((this.TargetElement.buildingReference == null || this.TargetElement.bDead) && this.bGoingToRepairing == false)
            {
               this.TargetElement = null;
            }
         }
         if(!this.bMoving && !this.bMovingToDoAction)
         {
            if(this.buildingReference == null)
            {
               Tracing.Trace("Bref null");
               return;
            }
            _loc1_ = this.buildingReference.tx + Config.EI_MAP_WIDTH * this.buildingReference.ty;
            _loc2_ = Base.Main.tileArray[_loc1_];
            if(_loc2_ == -1 || _loc2_ == null)
            {
               Base.Main.tileArray[_loc1_] = this.buildingReference;
               _loc2_ = this.buildingReference;
            }
            else if(_loc2_.mc != null && _loc2_.mc != this && IsoElement(_loc2_.mc).buildingReference != null && IsoElement(_loc2_.mc).buildingReference.building.subcat_functional != Constants.SUBCATFUNC_BUILDING_FARM)
            {
               if(_loc2_.mc is IsoBuilding || _loc2_.mc is IsoUnit)
               {
                  if(this.PlayerID == Constants.PLAYER_ENEMY && _loc2_.mc.PlayerID == Constants.PLAYER_SELF)
                  {
                     return;
                  }
                  _loc4_ = Base.Iso.encontrarTileProximaLibreRandom(this.buildingReference.tx,this.buildingReference.ty);
                  if(_loc4_.encontrado == true)
                  {
                     this.iaIA.iState = IA.STATE_FORCE_MOVE;
                     this.IA_Move(_loc4_.tx,_loc4_.ty);
                     _loc1_ = _loc4_.tx + Config.EI_MAP_WIDTH * _loc4_.ty;
                  }
               }
            }
            _loc3_ = Utils.TileToPixel(this.buildingReference.tx,this.buildingReference.ty);
            if(_loc3_.x != this.x || _loc3_.y != this.y)
            {
               if(this.buildingReference.building.id != Constants.ID_UNIT_SHIP && this.buildingReference.building.id != Constants.ID_UNIT_EAGLE && this.buildingReference.building.id != Constants.ID_UNIT_BOAT && this.buildingReference.building.id != Constants.ID_UNIT_ZEPPELIN)
               {
                  this.myMove = [_loc3_.x,_loc3_.y];
               }
            }
         }
         if(this.graphicInitialized && this.bIsCenterMapUnit && this.iconoSeleccionado == null)
         {
            if(Base.Main.bModeSpy && this.buildingReference.building.id == Constants.ID_UNIT_EAGLE)
            {
               Base.Main.seleccionarElemento(IsoInteractiveElement(this));
            }
            if(Base.Main.bModeQuest && (Base.Main.currentFriend == Constants.QUEST_SHIP || Base.Main.currentFriend == Constants.QUEST_SHIP_2) && (this.buildingReference.building.id == Constants.ID_UNIT_SHIP || this.buildingReference.building.id == Constants.ID_UNIT_BOAT || this.buildingReference.building.id == Constants.ID_UNIT_ZEPPELIN))
            {
               Base.Main.deseleccionarElementos();
               if(!this.bDead)
               {
                  Base.Main.seleccionarElemento(IsoInteractiveElement(this));
               }
            }
         }
      }
      
      public function updateAttack(param1:uint) : void
      {
         var _loc2_:Object = null;
         var _loc3_:Array = null;
         var _loc4_:Boolean = false;
         var _loc5_:Boolean = false;
         var _loc6_:int = 0;
         var _loc7_:int = 0;
         if(this.TargetElement == null)
         {
            this.bAttacking = false;
         }
         else if(this.buildingReference.building.id != Constants.ID_UNIT_CLERIC_HEALER && this.buildingReference.building.id != Constants.ID_UNIT_CLERIC_ENGINEER && this.buildingReference.building.id != Constants.ID_UNIT_TROLL_HEALER && this.buildingReference.building.id != Constants.ID_UNIT_ISIS_HEALER && this.buildingReference.building.id != Constants.ID_UNIT_ANGELICAL_SUPER_HEALER && this.TargetElement.PlayerID == this.PlayerID)
         {
            this.TargetElement = null;
            this.bAttacking = false;
         }
         else if(!(this.TargetElement is IsoFightingElement && IsoFightingElement(this.TargetElement).bDead))
         {
            if(this.TargetElement != null && !IsoFightingElement(this.TargetElement).bDead)
            {
               if(this.TargetElement.buildingReference != null)
               {
                  if(this.iIsoID == Base.Main.iDebugIsoID)
                  {
                     iIsoID;
                  }
                  _loc3_ = Base.Iso.distance(this,this.TargetElement);
                  if(_loc3_[0] <= this.iAttackRange && (this.nextPathX == x && this.nextPathY == y || this.nextPathX == 0 && this.nextPathY == 0 || (!this.bMoving && this.iAttackRange <= 1 || this.iAttackRange >= 2)))
                  {
                     this.aNodes = new Array();
                     if(Base.Main.tileArray[this.buildingReference.ty * Config.EI_MAP_WIDTH + this.buildingReference.tx] == -1)
                     {
                        Base.Main.tileArray[this.buildingReference.ty * Config.EI_MAP_WIDTH + this.buildingReference.tx] = this.buildingReference;
                     }
                     if((param1 + iDelayAttack) % this.iAttackInterval == 0)
                     {
                        if(this.iIsoID == Base.Main.iDebugIsoID)
                        {
                           this.iIsoID;
                        }
                        _loc4_ = true;
                        _loc5_ = Base.Iso.isElementValidTarget(this.TargetElement);
                        if(!_loc5_)
                        {
                           if(!this.isConfused)
                           {
                              this.addConfuseSymbol(5);
                           }
                        }
                        _loc4_ = _loc5_;
                        if(delegate != null && _loc4_)
                        {
                           _loc4_ = delegate.namespace1::onAttack(this);
                        }
                        if(_loc4_)
                        {
                           if(this.bSpecialUnit && this.iAnimation != Constants.ANIMATION_ATTACKING)
                           {
                              switch(this.buildingReference.building.id)
                              {
                                 case Constants.ID_UNIT_XENA:
                                 case Constants.ID_UNIT_EL_TIGER:
                                 case Constants.ID_UNIT_EL_ROYAL:
                                 case Constants.ID_UNIT_IF_WARRIOR2:
                                 case Constants.ID_UNIT_IF_WARRIOR2_EVIL:
                                    this.attackSpecialWhirlwind();
                                    break;
                                 case Constants.ID_UNIT_IF_HALBERDIER:
                                 case Constants.ID_UNIT_IF_HALBERDIER_EVIL:
                                    this.attackSpecialElephant(25);
                                    this.attackSpecialWhirlwind();
                                    break;
                                 case Constants.ID_UNIT_FOOTMAN_5:
                                 case Constants.ID_UNIT_MOUNTED_5:
                                    this.attackNormal();
                                    break;
                                 case Constants.ID_UNIT_ARCHER_5:
                                    this.dispararProjectil();
                                    break;
                                 case Constants.ID_UNIT_ELEPHANT:
                                 case Constants.ID_UNIT_ELEPHANT_BLACK:
                                    this.attackSpecialElephant(15);
                                    break;
                                 case Constants.ID_UNIT_IF_WARRIOR:
                                 case Constants.ID_UNIT_IF_WARRIOR_EVIL:
                                    this.attackSpecialElephant(25);
                                    break;
                                 case Constants.ID_UNIT_IF_KNIGHT:
                                 case Constants.ID_UNIT_IF_KNIGHT_EVIL:
                                    this.attackSpecialStream(MagicParticle.MAGIC_TYPE_FIRE_RED);
                                    break;
                                 case Constants.ID_UNIT_JUGGERNAUT:
                                    this.attackSpecialJuggernaut();
                                    break;
                                 case Constants.ID_UNIT_KING:
                                    this.attackSpecialKing();
                                    break;
                                 case Constants.ID_UNIT_ARTHUR:
                                    this.attackSpecialStream();
                                    break;
                                 case Constants.ID_UNIT_EL_DRUID:
                                    this.attackSpecialDruid();
                                    break;
                                 case Constants.ID_UNIT_VALKIRIA:
                                    this.attackSpecialValkiria();
                                    break;
                                 case Constants.ID_UNIT_WALLACE:
                                    this.attackSpecialWallace();
                                    break;
                                 case Constants.ID_UNIT_THOR:
                                    this.attackSpecialThor();
                                    break;
                                 case Constants.ID_UNIT_ANUBIS_AVATAR_EVIL:
                                 case Constants.ID_UNIT_EG_WARRIOR1:
                                 case Constants.ID_UNIT_HIGHELF:
                                    this.attackSpecialHighElf();
                                    break;
                                 case Constants.ID_UNIT_IF_ARCHER:
                                 case Constants.ID_UNIT_IF_ARCHER_EVIL:
                                    this.attackSpecialHellArcher();
                                    break;
                                 case Constants.ID_UNIT_MERLIN_RED:
                                 case Constants.ID_UNIT_MERLIN_RED_EVIL:
                                    this.attackSpecialMerlinRed();
                                    break;
                                 case Constants.ID_UNIT_SNAKE_EVIL:
                                 case Constants.ID_UNIT_SNAKE:
                                    this.attackSpecialSnake();
                              }
                           }
                           else
                           {
                              this.evitarAtaqueEspecial = false;
                              if(this.bSpecialUnit && this.iAnimation == Constants.ANIMATION_ATTACKING)
                              {
                              }
                              if(this.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_CLERIC)
                              {
                                 return;
                              }
                              if(this.iAttackRange > 1 && this.buildingReference.building.id != Constants.ID_UNIT_BOSS_GOLEM && this.buildingReference.building.id != Constants.ID_UNIT_BOSS_YETI && this.buildingReference.building.id != Constants.ID_UNIT_JUGGERNAUT && this.buildingReference.building.id != Constants.ID_UNIT_ANGEL_MECHA && (delegate == null || !delegate.namespace1::rangedMelee))
                              {
                                 this.dispararProjectil(this.projectileDelay);
                              }
                              else if(this.TargetElement != null && this.TargetElement is IsoFightingElement)
                              {
                                 if(this.buildingReference.building.id == Constants.ID_UNIT_THOR && this.TargetElement is IsoUnit)
                                 {
                                    IsoUnit(this.TargetElement).pushInAir(this,2);
                                    IsoFightingElement(this.TargetElement).recibirAtaque(uiAttack,this);
                                 }
                                 else if(this.buildingReference.building.id == Constants.ID_UNIT_KAMIKAZE)
                                 {
                                    this.explode();
                                 }
                                 else if(ElementsManager.hasElementPowers(this.buildingReference.building.subcat_functional))
                                 {
                                    _loc6_ = this.buildingReference.building.subcat_functional;
                                    _loc7_ = this.TargetElement.buildingReference.building.subcat_functional;
                                    if(ElementsManager.isStrongerAgainst(_loc6_,_loc7_))
                                    {
                                       IsoFightingElement(this.TargetElement).recibirAtaque(uiAttack * ElementsManager.ELEMENT_DAMAGE_MULTIPLIER.v,this);
                                    }
                                    else
                                    {
                                       IsoFightingElement(this.TargetElement).recibirAtaque(uiAttack,this);
                                    }
                                 }
                                 else
                                 {
                                    IsoFightingElement(this.TargetElement).recibirAtaque(uiAttack,this);
                                 }
                              }
                           }
                        }
                     }
                  }
                  else
                  {
                     if(this.TargetElement is IsoUnit && IsoUnit(TargetElement).bMoving)
                     {
                        if(this.sqSquad != null && !this.sqSquad.squadReposicionada)
                        {
                           this.sqSquad.reposicionarSquad(IsoFightingElement(TargetElement));
                        }
                        else if(this.sqSquad == null && !this.unitReposicionada)
                        {
                           this.IA_Attack(IsoFightingElement(this.TargetElement));
                           this.unitReposicionada = true;
                           if(this.timerReposition != null)
                           {
                              this.timerReposition.stop();
                           }
                           this.timerReposition.start();
                        }
                     }
                     if(!this.bMoving)
                     {
                        if(this.TargetElement != null && this.TargetElement.buildingReference != null)
                        {
                           if(!this.unitReAtacando)
                           {
                              this.IA_Attack(IsoFightingElement(this.TargetElement));
                              this.unitReAtacando = true;
                              if(this.timerReAttacking != null)
                              {
                                 this.timerReAttacking.stop();
                              }
                              this.timerReAttacking.start();
                           }
                        }
                     }
                  }
               }
            }
            else
            {
               this.TargetElement = null;
               this.bAttacking = false;
            }
         }
         if((!this.bAttacking || this.TargetElement == null) && delegate != null)
         {
            delegate.namespace1::onLeaveFight(this);
         }
      }
      
      public function dispararProjectil(param1:int = 0) : void
      {
         if(this.tProjectil != null)
         {
            this.tProjectil.stop();
            this.tProjectil.removeEventListener(TimerEvent.TIMER_COMPLETE,this.shootProjectil);
            this.tProjectil = null;
         }
         this.playShotAnimation();
         if(param1 == 0)
         {
            this.shootProjectil();
         }
         else
         {
            this.tProjectil = new Timer(param1 / 30 * 1000,0);
            this.tProjectil.addEventListener(TimerEvent.TIMER,this.shootProjectil);
            this.tProjectil.start();
         }
      }
      
      public function cancelProjectilTimer() : void
      {
         if(this.tProjectil != null)
         {
            this.tProjectil.stop();
            this.tProjectil.removeEventListener(TimerEvent.TIMER_COMPLETE,this.shootProjectil);
            this.tProjectil = null;
         }
      }
      
      public function getProjectileTypeById(param1:int) : int
      {
         var _loc2_:int = Constants.PROJECTILE_ARROW;
         switch(param1)
         {
            case Constants.ID_UNIT_ARCHER_1:
            case Constants.ID_UNIT_ARCHER_2:
            case Constants.ID_UNIT_ARCHER_3:
            case Constants.ID_UNIT_ARCHER2_MOUNTED:
            case Constants.ID_UNIT_HIGHELF:
            case Constants.ID_UNIT_TROLL_ARCHER:
            case Constants.ID_UNIT_EL_ARCHER:
               _loc2_ = Constants.PROJECTILE_ARROW;
               break;
            case Constants.ID_UNIT_IF_ARCHER:
            case Constants.ID_UNIT_IF_ARCHER_EVIL:
               _loc2_ = Constants.PROJECTILE_FIRE_ARROW;
               break;
            case Constants.ID_UNIT_EL_ROYAL_ARCHER:
               _loc2_ = Constants.PROJECTILE_ROYAL_ARROW;
               break;
            case Constants.ID_UNIT_SIEGE_ESCORPION:
            case Constants.ID_UNIT_TROLL_SIEGE_2:
            case Constants.ID_UNIT_TOWER_MOBILE:
               _loc2_ = Constants.PROJECTILE_LARGEARROW;
               break;
            case Constants.ID_UNIT_EL_BALLISTA:
               _loc2_ = Constants.PROJECTILE_LARGEARROW_GOLD;
               break;
            case Constants.ID_UNIT_SIEGE_CATAPULTA:
            case Constants.ID_UNIT_TROLL_SIEGE_3:
               _loc2_ = Constants.PROJECTILE_ROCK;
               break;
            case Constants.ID_UNIT_TROLL_BOULDER:
               _loc2_ = Constants.PROJECTILE_BOULDER;
               break;
            case Constants.ID_UNIT_LANZAPIEDRAS:
               _loc2_ = Constants.PROJECTILE_CANNONBALL;
               break;
            case Constants.ID_UNIT_SIEGE_CANON:
            case Constants.ID_UNIT_TROLL_SIEGE_4:
            case Constants.ID_UNIT_SHIP:
            case Constants.ID_UNIT_ZEPPELIN:
               _loc2_ = Constants.PROJECTILE_CANNONBALL;
               break;
            case Constants.ID_UNIT_SIEGE_FIRECANON:
            case Constants.ID_UNIT_DRAGGY:
            case Constants.ID_UNIT_DRAGGY_RED_EVIL:
               _loc2_ = Constants.PROJECTILE_FIREBALL;
               break;
            case Constants.ID_UNIT_TROLL_6:
            case Constants.ID_UNIT_AXETHROWER_PLAYER:
            case Constants.ID_UNIT_TROLL_AXETHROWER:
               _loc2_ = Constants.PROJECTILE_AXES;
               break;
            case Constants.ID_UNIT_VIKING_AXE:
               _loc2_ = Constants.PROJECTILE_DESTRAL;
               break;
            case Constants.ID_UNIT_BOSS_DRAGON:
               _loc2_ = Constants.PROJECTILE_FUEGO_GIGANTE;
               break;
            case Constants.ID_UNIT_BOSS_ROCKDRILLER:
            case Constants.ID_UNIT_ROCKDRILLER:
            case Constants.ID_UNIT_ROCKDRILLER_EVIL:
               _loc2_ = Constants.PROJECTILE_NAPALM;
               break;
            case Constants.ID_UNIT_OCTOPUS:
            case Constants.ID_UNIT_OCTOPUS_SU:
               _loc2_ = Constants.PROJECTILE_INK;
               break;
            case Constants.ID_UNIT_PENGUIN:
               _loc2_ = Constants.PROJECTILE_SNOW;
               break;
            case Constants.ID_UNIT_DRAGGY_BLUE_EVIL:
            case Constants.ID_UNIT_MERLIN:
            case Constants.ID_UNIT_MERLIN_BLUE_EVIL:
            case Constants.ID_UNIT_MERLIN_CASTLE3:
               _loc2_ = Constants.PROJECTILE_LIGHTNING;
               break;
            case Constants.ID_UNIT_AT_ARCHER_EVIL:
            case Constants.ID_UNIT_AT_WARRIOR2:
               _loc2_ = Constants.PROJECTILE_CHORRITO;
               break;
            case Constants.ID_UNIT_AT_SEAHORSE_EVIL:
            case Constants.ID_UNIT_AT_WARRIOR4:
               _loc2_ = Constants.PROJECTILE_CHORRAZO;
               break;
            case Constants.ID_UNIT_ENT:
               _loc2_ = Constants.PROJECTILE_BOULDER;
               break;
            case Constants.ID_UNIT_SNAKE:
               _loc2_ = Constants.PROJECTILE_POISON_SPIT;
               break;
            case Constants.ID_UNIT_DRAGGY_GREEN:
               _loc2_ = Constants.PROJECTILE_LIGHT_MINIBEAM;
               break;
            case Constants.ID_UNIT_ZOMBIE_BIG:
               _loc2_ = Constants.PROJECTILE_ZOMBIE_HEAD;
               break;
            case Constants.ID_UNIT_ARCANGEL:
               _loc2_ = Constants.PROJECTILE_LIGHT_BEAM;
               break;
            default:
               _loc2_ = Constants.PROJECTILE_ARROW;
         }
         return _loc2_;
      }
      
      public function shootProjectil(param1:Event = null, param2:String = "proyectilePoint", param3:IsoInteractiveElement = null, param4:int = 0, param5:Boolean = false, param6:Number = 0, param7:int = -1, param8:Object = null, param9:int = -1, param10:Boolean = false, param11:Array = null) : void
      {
         var _loc12_:FXArrowAnimation = null;
         var _loc17_:Number = NaN;
         var _loc18_:Number = NaN;
         var _loc19_:Object = null;
         var _loc20_:Object = null;
         var _loc21_:Number = NaN;
         var _loc22_:Number = NaN;
         var _loc23_:Point = null;
         var _loc24_:Object = null;
         if(param3 == null && TargetElement == null && param8 == null)
         {
            return;
         }
         if(!param3 && !param8)
         {
            param3 = TargetElement;
         }
         var _loc13_:int = 1;
         var _loc14_:Boolean = false;
         var _loc15_:Number = 1;
         var _loc16_:Number = -1;
         if(this.tProjectil != null)
         {
            this.tProjectil.stop();
            this.tProjectil.removeEventListener(TimerEvent.TIMER_COMPLETE,this.shootProjectil);
            this.tProjectil = null;
         }
         if(Boolean(param3) && Boolean(param3.bDead) || bDead)
         {
            return;
         }
         switch(this.buildingReference.building.id)
         {
            case Constants.ID_UNIT_ARCHER_1:
            case Constants.ID_UNIT_ARCHER_2:
            case Constants.ID_UNIT_ARCHER_3:
            case Constants.ID_UNIT_ARCHER2_MOUNTED:
            case Constants.ID_UNIT_HIGHELF:
            case Constants.ID_UNIT_TROLL_ARCHER:
            case Constants.ID_UNIT_EL_ARCHER:
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_ARCHER,this);
               shootProjectile2(ProjectileDefinition.ARROW);
               return;
            case Constants.ID_UNIT_IF_ARCHER:
            case Constants.ID_UNIT_IF_ARCHER_EVIL:
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_ARCHER,this);
               shootProjectile2(ProjectileDefinition.FIRE_ARROW);
               return;
            case Constants.ID_UNIT_EL_ROYAL_ARCHER:
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_ARCHER,this);
               shootProjectile2(ProjectileDefinition.ROYAL_ARROW);
               return;
            case Constants.ID_UNIT_SIEGE_ESCORPION:
            case Constants.ID_UNIT_TROLL_SIEGE_2:
            case Constants.ID_UNIT_TOWER_MOBILE:
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_BIG_ARCHER,this);
               shootProjectile2(ProjectileDefinition.LARGE_ARROW);
               return;
            case Constants.ID_UNIT_EL_BALLISTA:
               _loc13_ = Constants.PROJECTILE_LARGEARROW_GOLD;
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_BIG_ARCHER,this);
               break;
            case Constants.ID_UNIT_SIEGE_CATAPULTA:
            case Constants.ID_UNIT_TROLL_SIEGE_3:
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_CANNON,this);
               shootProjectile2(ProjectileDefinition.ROCK);
               return;
            case Constants.ID_UNIT_TROLL_BOULDER:
               _loc13_ = Constants.PROJECTILE_BOULDER;
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_CANNON,this);
               break;
            case Constants.ID_UNIT_LANZAPIEDRAS:
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_CANNON,this);
               shootProjectile2(ProjectileDefinition.BOULDER);
               return;
            case Constants.ID_UNIT_SIEGE_CANON:
            case Constants.ID_UNIT_TROLL_SIEGE_4:
            case Constants.ID_UNIT_SHIP:
            case Constants.ID_UNIT_ZEPPELIN:
               _loc13_ = Constants.PROJECTILE_CANNONBALL;
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_CANNON,this);
               break;
            case Constants.ID_UNIT_SIEGE_FIRECANON:
            case Constants.ID_UNIT_DRAGGY:
            case Constants.ID_UNIT_DRAGGY_RED_EVIL:
               _loc13_ = Constants.PROJECTILE_FIREBALL;
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_CANNON,this);
               break;
            case Constants.ID_UNIT_TROLL_6:
            case Constants.ID_UNIT_AXETHROWER_PLAYER:
            case Constants.ID_UNIT_TROLL_AXETHROWER:
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_BIG_ARCHER,this);
               shootProjectile2(ProjectileDefinition.AXE);
               return;
            case Constants.ID_UNIT_VIKING_AXE:
               _loc13_ = Constants.PROJECTILE_DESTRAL;
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_BIG_ARCHER,this);
               break;
            case Constants.ID_UNIT_BOSS_DRAGON:
               _loc13_ = Constants.PROJECTILE_FUEGO_GIGANTE;
               break;
            case Constants.ID_UNIT_BOSS_ROCKDRILLER:
            case Constants.ID_UNIT_ROCKDRILLER:
            case Constants.ID_UNIT_ROCKDRILLER_EVIL:
               _loc13_ = Constants.PROJECTILE_NAPALM;
               break;
            case Constants.ID_UNIT_OCTOPUS:
            case Constants.ID_UNIT_OCTOPUS_SU:
               _loc13_ = Constants.PROJECTILE_INK;
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_ARCHER,this);
               break;
            case Constants.ID_UNIT_PENGUIN:
               _loc13_ = Constants.PROJECTILE_SNOW;
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_BIG_ARCHER,this);
               break;
            case Constants.ID_UNIT_DRAGGY_BLUE_EVIL:
            case Constants.ID_UNIT_MERLIN:
            case Constants.ID_UNIT_MERLIN_BLUE_EVIL:
            case Constants.ID_UNIT_MERLIN_CASTLE3:
               _loc13_ = Constants.PROJECTILE_LIGHTNING;
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_BIG_ARCHER,this);
               break;
            case Constants.ID_UNIT_AT_ARCHER_EVIL:
            case Constants.ID_UNIT_AT_WARRIOR2:
               _loc13_ = Constants.PROJECTILE_CHORRITO;
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_ARCHER,this);
               break;
            case Constants.ID_UNIT_AT_SEAHORSE_EVIL:
            case Constants.ID_UNIT_AT_WARRIOR4:
               _loc13_ = Constants.PROJECTILE_CHORRAZO;
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_ARCHER,this);
               break;
            case Constants.ID_UNIT_ENT:
               _loc13_ = Constants.PROJECTILE_BOULDER;
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_CANNON,this);
               break;
            case Constants.ID_UNIT_SNAKE:
               _loc13_ = Constants.PROJECTILE_POISON_SPIT;
               break;
            case Constants.ID_UNIT_DRAGGY_GREEN:
               _loc13_ = Constants.PROJECTILE_LIGHT_MINIBEAM;
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_BIG_ARCHER,this);
               break;
            case Constants.ID_UNIT_ZOMBIE_BIG:
               _loc13_ = Constants.PROJECTILE_ZOMBIE_HEAD;
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_BIG_ARCHER,this);
               break;
            case Constants.ID_UNIT_ARCANGEL:
               _loc13_ = Constants.PROJECTILE_LIGHT_BEAM;
               Base.Sound.playSfx(SoundManager.SFX_ATTACK_BIG_ARCHER,this);
         }
         if(delegate != null)
         {
            if(param4 == 0)
            {
               _loc13_ = delegate.namespace1::iProjectileType;
               _loc14_ = delegate.namespace1::shootBeam;
               _loc15_ = delegate.namespace1::beamDuration;
            }
            else
            {
               _loc13_ = param4;
               _loc14_ = param5;
               _loc15_ = param6;
            }
            _loc16_ = delegate.namespace1::projectileTimeFactor;
         }
         if(this.bmd is DisplayObjectContainer && (_loc19_ = this.bmd.getChildAt(0)) is DisplayObjectContainer && ((_loc20_ = _loc19_.getChildByName(param2)) is MovieClip || (_loc20_ = _loc19_.getChildByName("proyectilePoint")) is MovieClip || (_loc20_ = _loc19_.getChildByName("projectilePoint")) is MovieClip))
         {
            _loc23_ = _loc20_.localToGlobal(new Point());
            _loc23_ = this.parent.globalToLocal(_loc23_);
            _loc17_ = _loc23_.x;
            _loc18_ = _loc23_.y;
         }
         else
         {
            _loc17_ = x;
            _loc18_ = y - this.bmd.height * Constants.DIST_ALTURA_TIRO;
         }
         if(param3)
         {
            _loc21_ = param3.x;
            _loc22_ = param3.y;
         }
         else
         {
            _loc24_ = Utils.TileToPixel(param8.tx,param8.ty);
            _loc21_ = Number(_loc24_.x);
            _loc22_ = Number(_loc24_.y);
         }
         if(Boolean(param3) && param3.bmd != null)
         {
            _loc22_ -= param3.bmd.height * Constants.DIST_ALTURA_TIRO;
         }
         if(param7 == -1)
         {
            param7 = uiAttack;
         }
         _loc12_ = new FXArrowAnimation(_loc13_,endAttack,_loc17_,_loc18_,_loc21_,_loc22_,param3,param7,this,_loc14_,_loc15_,_loc16_);
         Base.Main.buildingLayer.addChild(_loc12_);
         Base.Main.vProyectiles.push(_loc12_);
         if(param11 != null)
         {
            _loc12_.disparo_mc.filters = param11;
         }
         if(param9 != -1)
         {
            _loc12_.addEventListener(Event.ENTER_FRAME,this.checkForFrameHandler);
            _loc12_.targetFrame = param9;
            this.sigFoundProjFrame = new Signal(MovieClip);
         }
         if(param10)
         {
            _loc12_.addEventListener(Event.ENTER_FRAME,this.checkForEndHandler);
            this.sigReachedProjEnd = new Signal(MovieClip);
         }
      }
      
      private function checkForFrameHandler(param1:Event) : void
      {
         var _loc2_:FXArrowAnimation = FXArrowAnimation(param1.currentTarget);
         var _loc3_:MovieClip = MovieClip(_loc2_.disparo_mc.getChildAt(0));
         if(_loc3_.currentFrame == _loc2_.targetFrame)
         {
            _loc2_.removeEventListener(Event.ENTER_FRAME,this.checkForFrameHandler);
            this.sigFoundProjFrame.dispatch(_loc2_);
         }
      }
      
      private function checkForEndHandler(param1:Event) : void
      {
         var _loc2_:FXArrowAnimation = FXArrowAnimation(param1.currentTarget);
         var _loc3_:MovieClip = MovieClip(_loc2_.disparo_mc.getChildAt(0));
         if(_loc3_.currentFrame == _loc3_.totalFrames)
         {
            _loc2_.removeEventListener(Event.ENTER_FRAME,this.checkForEndHandler);
            this.sigReachedProjEnd.dispatch(_loc2_);
         }
      }
      
      public function attackNormal() : void
      {
         if(this.iAnimation == Constants.ANIMATION_ATTACKING_SPECIAL1 && TargetElement != null)
         {
            IsoFightingElement(TargetElement).recibirAtaque(uiAttack,this);
         }
      }
      
      public function attackSpecialJuggernaut() : void
      {
         switch(this.iAnimation)
         {
            case Constants.ANIMATION_ATTACKING_SPECIAL1:
               this.attackSpecialElephant(10);
               this.attackSpecialWhirlwind();
               break;
            case Constants.ANIMATION_ATTACKING_SPECIAL2:
               this.attackSpecialArrowStorm(MagicParticle.MAGIC_TYPE_FIRE_METEOR,20);
         }
      }
      
      public function attackSpecialElephant(param1:int) : void
      {
         if(this.iAnimation == Constants.ANIMATION_ATTACKING_SPECIAL1)
         {
            new MagicParticle(this,this.buildingReference.tx,this.buildingReference.ty,MagicParticle.MAGIC_TYPE_EXPANSIVE_WAVE,this.uiAttack / 2,param1);
         }
      }
      
      public function attackSpecialEnt() : void
      {
         var _loc2_:Array = null;
         var _loc3_:Array = null;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:MagicParticle = null;
         var _loc1_:int = MagicParticle.MAGIC_TYPE_RAIZ;
         if(this.iAnimation == Constants.ANIMATION_ATTACKING_SPECIAL1)
         {
            switch(this.currentDirection)
            {
               case 1:
               case 2:
                  _loc2_ = [-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2];
                  _loc3_ = [-1,-1,-1,-1,-1,-2,-2,-2,-2,-2,-3,-3,-3,-3,-3,-4,-4,-4,-4,-4,-5,-5,-5,-5,-5,-6,-6,-6,-6,-6,-7,-7,-7,-7,-7];
                  break;
               case 3:
               case 4:
                  _loc2_ = [1,1,1,1,1,2,2,2,2,2,3,3,3,3,3,4,4,4,4,4,5,5,5,5,5,6,6,6,6,6,7,7,7,7,7];
                  _loc3_ = [-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2];
                  break;
               case 5:
               case 8:
                  _loc2_ = [-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2];
                  _loc3_ = [1,1,1,1,1,2,2,2,2,2,3,3,3,3,3,4,4,4,4,4,5,5,5,5,5,6,6,6,6,6,7,7,7,7,7];
                  break;
               case 7:
               case 6:
                  _loc2_ = [-1,-1,-1,-1,-1,-2,-2,-2,-2,-2,-3,-3,-3,-3,-3,-4,-4,-4,-4,-4,-5,-5,-5,-5,-5,-6,-6,-6,-6,-6,-7,-7,-7,-7,-7];
                  _loc3_ = [-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2,-2,-1,0,1,2];
            }
            _loc4_ = 0;
            while(_loc4_ < 7)
            {
               _loc5_ = 0;
               while(_loc5_ < 5)
               {
                  _loc6_ = new MagicParticle(this,buildingReference.tx + _loc2_[5 * _loc4_ + _loc5_],buildingReference.ty + _loc3_[5 * _loc4_ + _loc5_],_loc1_,uiAttack,_loc4_ * 30);
                  _loc5_++;
               }
               _loc4_++;
            }
         }
      }
      
      public function attackSpecialValkiria() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:IsoFightingElement = null;
         var _loc4_:Array = null;
         if(this.iAnimation == Constants.ANIMATION_ATTACKING_SPECIAL1)
         {
            _loc4_ = Base.Iso.getNearestUnits(this.buildingReference.tx,this.buildingReference.ty,2,20,true,this.fCheckValkyrAuraUnit,this.PlayerID == Constants.PLAYER_SELF);
            _loc2_ = int(_loc4_.length);
            _loc1_ = 0;
            while(_loc1_ < _loc2_)
            {
               _loc3_ = _loc4_[_loc1_];
               IsoUnit(_loc3_).recibirVida(this.uiAttack,this);
               new MagicParticle(this,_loc3_.buildingReference.tx,_loc3_.buildingReference.ty,MagicParticle.MAGIC_TYPE_STARS,0,0);
               _loc1_++;
            }
         }
      }
      
      public function fCheckValkyrAuraUnit(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1 is IsoUnit && param1.PlayerID == param2 && (param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_ARCHER || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_CLERIC || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_FOOTMAN || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_MOUNTED || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_PEASANT) && !param1.bDead && IsoUnit(param1).eContainer == null)
         {
            return true;
         }
         return false;
      }
      
      public function attackSpecialWallace() : void
      {
         if(this.iAnimation == Constants.ANIMATION_ATTACKING_SPECIAL1)
         {
            new MagicParticle(this,this.buildingReference.tx,this.buildingReference.ty,MagicParticle.MAGIC_TYPE_AURA_WALLACE,2,0);
         }
      }
      
      public function preloadSpell(param1:int) : void
      {
         var idSpell:int = param1;
         if(Base.Magic == null)
         {
            Base.Magic = MagicManager.getInstance(Base.Items.magicList);
         }
         this.spell = Base.Magic.getSpell(idSpell);
         this.spell.addEventListener(MagicSpell.EVT_MAGIC_ASSET_LOADED,function(param1:*):void
         {
            var _loc2_:int = this.buildingReference != null && this.buildingReference.building != null ? this.buildingReference.building.id : -1;
            Tracing.Trace("SPELL PRELOADED FOR UNIT: " + _loc2_);
         });
      }
      
      public function attackSpecialMerlinRed() : void
      {
         var _loc1_:MagicParticle = null;
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:int = this.buildingReference.building.attack * 1.5;
         if(this.TargetElement != null && this.TargetElement.bDead != true && this.spell != null)
         {
            _loc2_ = this.TargetElement.buildingReference.tx;
            _loc3_ = this.TargetElement.buildingReference.ty;
            Tracing.Trace("CASTING RED MERLIN\'S SPECIAL ATTACK");
            _loc1_ = new MagicParticleSpell(_loc2_,_loc3_,_loc4_,0,this.spell.magicAsset,1,1,MagicParticleSpell.DEPTH_ABOVE_ALL);
            _loc1_.onAttack = this.spell.onAttackFunction;
         }
         else
         {
            Tracing.Trace("NOT CASTING RED MERLIN\'S SPECIAL ATTACK COZ NO TARGETELEMENT OR DEAD");
         }
      }
      
      public function attackSpecialSnake() : void
      {
         var _loc1_:Array = null;
         var _loc2_:Array = null;
         var _loc3_:MagicParticle = null;
         var _loc4_:int = 0;
         _loc1_ = new Array();
         _loc2_ = new Array();
         if(this.evitarAtaqueEspecial == true)
         {
            return;
         }
         this.evitarAtaqueEspecial = true;
         _loc1_ = Base.Iso.getNearestUnits(this.buildingReference.tx,this.buildingReference.ty,10,5,true,this.fCheckWeakUnits,this.PlayerID == Constants.PLAYER_ENEMY);
         if(_loc1_.length < 5)
         {
            _loc4_ = 0;
            while(_loc4_ < 5 - _loc1_.length)
            {
               _loc2_.push(Base.Iso.encontrarTileProximaLibreRandom(this.buildingReference.tx,this.buildingReference.ty,10));
               _loc4_++;
            }
         }
      }
      
      private function endEating(param1:IsoFightingElement, param2:IsoFightingElement, param3:int) : void
      {
         IsoUnit(param2).pushInAirEnd();
         IsoUnit(param2).Incapacitated = false;
         param2.recibirAtaque(param3,param1);
      }
      
      public function fCheckWeakUnits(param1:IsoFightingElement, param2:int) : Boolean
      {
         var _loc3_:Boolean = false;
         if(param1 != null && param1 is IsoUnit && param1.PlayerID == Constants.PLAYER_ENEMY && param1.buildingReference.building.life <= 300 && !param1.bDead && IsoUnit(param1).eContainer == null)
         {
            _loc3_ = true;
         }
         return _loc3_;
      }
      
      public function attackSpecialThor() : void
      {
         var _loc1_:Number = NaN;
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         if(this.iAnimation == Constants.ANIMATION_ATTACKING_SPECIAL1)
         {
            _loc2_ = this.buildingReference.tx;
            _loc3_ = this.buildingReference.ty;
            _loc5_ = _loc3_ - 2;
            while(_loc5_ <= _loc3_ + 2)
            {
               _loc4_ = _loc2_ - 2;
               while(_loc4_ <= _loc2_ + 2)
               {
                  _loc1_ = Math.random();
                  if(_loc1_ < 0.3)
                  {
                     new MagicParticle(this,_loc4_,_loc5_,MagicParticle.MAGIC_TYPE_LIGHTNING,this.uiAttack,_loc1_ * 120);
                  }
                  _loc4_++;
               }
               _loc5_++;
            }
         }
      }
      
      public function attackSpecialHighElf() : void
      {
         var _loc1_:Object = null;
         var _loc2_:int = 0;
         var _loc3_:IsoUnit = null;
         if(this.iAnimation == Constants.ANIMATION_ATTACKING_SPECIAL1)
         {
            if(this.specialStatus == 0)
            {
               this.specialStatus = 1;
               new MagicParticle(this,this.buildingReference.tx,this.buildingReference.ty,MagicParticle.MAGIC_TYPE_DUPLICATE,1,0);
            }
         }
      }
      
      public function attackSpecialArrowStorm(param1:int, param2:int = 10, param3:int = 2, param4:Number = 1, param5:Number = 20, param6:Number = 10) : Point
      {
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         var _loc11_:IsoInteractiveElement = null;
         var _loc7_:Dictionary = new Dictionary();
         var _loc8_:uint = 0;
         while(_loc8_ < param2)
         {
            _loc11_ = this.TargetElement;
            if(_loc11_ == null)
            {
               _loc11_ = this;
            }
            _loc9_ = _loc11_.buildingReference.tx - param3 + Math.round(Math.random() * param3 * 2);
            _loc10_ = _loc11_.buildingReference.ty - param3 + Math.round(Math.random() * param3 * 2);
            while(_loc7_[_loc9_ + "_" + _loc10_] != null)
            {
               _loc9_ = _loc11_.buildingReference.tx - param3 + Math.round(Math.random() * param3 * 2);
               _loc10_ = _loc11_.buildingReference.ty - param3 + Math.round(Math.random() * param3 * 2);
               _loc7_[_loc9_ + "_" + _loc10_] = true;
            }
            new MagicParticle(this,_loc9_,_loc10_,param1,uiAttack * param4,param5 + Math.round(Math.random() * param6));
            _loc8_++;
         }
         if(_loc11_ == null)
         {
            return new Point(this.buildingReference.tx,this.buildingReference.ty);
         }
         return new Point(_loc11_.buildingReference.tx,_loc11_.buildingReference.ty);
      }
      
      public function attackSpecialStormSymmetric(param1:int, param2:int = 2, param3:Number = 1, param4:Number = 20, param5:Number = 10) : Point
      {
         var _loc6_:Point = null;
         var _loc8_:int = 0;
         if(this.TargetElement == null)
         {
            _loc6_ = new Point(this.buildingReference.tx,this.buildingReference.ty);
         }
         else
         {
            _loc6_ = new Point(TargetElement.buildingReference.tx,TargetElement.buildingReference.ty);
         }
         var _loc7_:int = param2 * -1;
         while(_loc7_ <= param2)
         {
            _loc8_ = param2 * -1;
            while(_loc8_ <= param2)
            {
               new MagicParticle(this,_loc6_.x + _loc8_,_loc6_.y + _loc7_,param1,uiAttack * param3,param4 + Math.round(Math.random() * param5));
               _loc8_++;
            }
            _loc7_++;
         }
         return _loc6_;
      }
      
      public function attackSpecialStormTimed(param1:int, param2:int = 2, param3:Number = 0.5, param4:Number = 0.1, param5:Number = 2, param6:Function = null, param7:int = 0) : Point
      {
         var _loc8_:Point = null;
         var _loc13_:int = 0;
         var _loc14_:int = 0;
         this.timedProjType = param1;
         this.timedDmgMultiplier = param3;
         this.timedStormCallBack = param6;
         this.stormHitRange = param7;
         if(this.TargetElement == null)
         {
            _loc8_ = new Point(this.buildingReference.tx,this.buildingReference.ty);
         }
         else
         {
            _loc13_ = int(Base.Iso.distance(this,this.TargetElement)[0]);
            if(_loc13_ > this.iAttackRange)
            {
               _loc8_ = new Point(this.buildingReference.tx,this.buildingReference.ty);
            }
            else
            {
               _loc8_ = new Point(TargetElement.buildingReference.tx,TargetElement.buildingReference.ty);
            }
         }
         this.timedStormCords = new Array();
         var _loc9_:int = param2 * -1;
         while(_loc9_ <= param2)
         {
            _loc14_ = param2 * -1;
            while(_loc14_ <= param2)
            {
               this.timedStormCords.push(new Point(_loc8_.x + _loc14_,_loc8_.y + _loc9_));
               _loc14_++;
            }
            _loc9_++;
         }
         var _loc10_:Number = param4 * 1000;
         var _loc11_:Number = param5 * 1000;
         var _loc12_:Number = _loc11_ / _loc10_;
         this.timedStormTimer = new Timer(_loc10_,_loc12_);
         this.timedStormTimer.addEventListener(TimerEvent.TIMER,this.do_specialStormTimed);
         this.timedStormCounter = 0;
         this.timedStormTimer.start();
         this.stormParticleColorMatrix = null;
         return _loc8_;
      }
      
      public function getRandomTileWithinRange(param1:int = -1, param2:int = -1, param3:int = -1) : Point
      {
         var _loc14_:int = 0;
         var _loc4_:int = param1 == -1 ? buildingReference.tx : param1;
         var _loc5_:int = param2 == -1 ? buildingReference.ty : param2;
         var _loc6_:int = param3 == -1 ? this.iAttackRange : param3;
         var _loc7_:Array = new Array();
         var _loc8_:int = _loc5_ - _loc6_;
         var _loc9_:int = _loc5_ + _loc6_;
         var _loc10_:int = _loc4_ - _loc6_;
         var _loc11_:int = _loc4_ + _loc6_;
         var _loc12_:int = _loc8_;
         while(_loc12_ <= _loc9_)
         {
            _loc14_ = _loc10_;
            while(_loc14_ <= _loc11_)
            {
               _loc7_.push(new Point(_loc14_,_loc12_));
               _loc14_++;
            }
            _loc12_++;
         }
         var _loc13_:int = Math.round(Math.random() * (_loc7_.length - 1));
         return _loc7_[_loc13_];
      }
      
      public function setStormParticleColorMatrix(param1:Array) : void
      {
         this.stormParticleColorMatrix = param1;
      }
      
      private function do_specialStormTimed(param1:TimerEvent) : void
      {
         var _loc4_:Point = null;
         var _loc2_:int = Math.round(Math.random() * (this.timedStormCords.length - 1));
         var _loc3_:Point = this.timedStormCords[_loc2_];
         if(this.isUnitTurn())
         {
            this.swapTargetElement();
            if(TargetElement != null)
            {
               _loc3_ = new Point(this.TargetElement.buildingReference.tx,this.TargetElement.buildingReference.ty);
            }
         }
         var _loc5_:MagicParticle = new MagicParticle(this,_loc3_.x,_loc3_.y,this.timedProjType,uiAttack * this.timedDmgMultiplier,this.stormHitRange,this.timedStormCallBack);
         if(this.stormParticleColorMatrix != null)
         {
            _loc5_.filters = this.stormParticleColorMatrix;
         }
         ++this.timedStormCounter;
      }
      
      protected function isUnitTurn() : Boolean
      {
         return this.timedStormCounter % 2 == 0;
      }
      
      public function swapTargetElement() : void
      {
         var _loc4_:IsoUnit = null;
         if(this.lastTargerElement == null && TargetElement != null)
         {
            this.lastTargerElement = IsoFightingElement(TargetElement);
            return;
         }
         var _loc1_:int = buildingReference.tx;
         var _loc2_:int = buildingReference.ty;
         var _loc3_:Array = Base.Iso.getNearestUnits(_loc1_,_loc2_,this.iAttackRange,50,true,null,PlayerID == Constants.PLAYER_ENEMY);
         for each(_loc4_ in _loc3_)
         {
            if(!_loc4_.bDead)
            {
               if(_loc4_ != this.lastTargerElement)
               {
                  this.TargetElement = _loc4_;
                  this.lastTargerElement = IsoUnit(this.TargetElement);
                  break;
               }
            }
         }
      }
      
      public function attackSpecialHellArcher() : void
      {
         if(this.iAnimation == Constants.ANIMATION_ATTACKING_SPECIAL1)
         {
            this.attackSpecialArrowStorm(MagicParticle.MAGIC_TYPE_FIRE_ARROW,10);
         }
      }
      
      public function attackSpecialWhirlwind() : void
      {
         var _loc1_:IsoFightingElement = null;
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:int = 4;
         var _loc5_:int = 0;
         var _loc6_:Number = this.buildingReference.tx;
         var _loc7_:Number = this.buildingReference.ty;
         if(this.iAnimation == Constants.ANIMATION_ATTACKING_SPECIAL1)
         {
            if(this.TargetElement != null && this.TargetElement is IsoFightingElement)
            {
               _loc3_ = -1;
               while(_loc3_ <= 1)
               {
                  _loc2_ = -1;
                  while(_loc2_ <= 1)
                  {
                     if(_loc3_ != 0 && _loc2_ != 0)
                     {
                        _loc1_ = Base.Iso.getNearestTarget(_loc6_ + _loc2_,_loc7_ + _loc3_,this.PlayerID == Constants.PLAYER_ENEMY,0,true,Base.Iso.fCheckNearestTarget);
                        if(_loc1_ != null)
                        {
                           _loc1_.recibirAtaque(uiAttack,this);
                           if(++_loc5_ >= _loc4_)
                           {
                              break;
                           }
                        }
                     }
                     _loc2_++;
                  }
                  if(_loc5_ >= _loc4_)
                  {
                     break;
                  }
                  _loc3_++;
               }
            }
         }
      }
      
      public function attackSpecialStream(param1:int = 2, param2:int = 4, param3:int = 10, param4:Function = null) : void
      {
         var _loc9_:uint = 0;
         var _loc5_:Number = this.buildingReference.tx;
         var _loc6_:Number = this.buildingReference.ty;
         var _loc7_:int = 0;
         var _loc8_:int = 0;
         if(this.iAnimation == Constants.ANIMATION_ATTACKING_SPECIAL1)
         {
            switch(this.currentDirection)
            {
               case Constants.ORIENTATION_DOWN_RIGHT:
                  _loc7_ = 1;
                  break;
               case Constants.ORIENTATION_DOWN_LEFT:
                  _loc8_ = 1;
                  break;
               case Constants.ORIENTATION_UP_LEFT:
                  _loc7_ = -1;
                  break;
               case Constants.ORIENTATION_UP_RIGHT:
                  _loc8_ = -1;
                  break;
               case Constants.ORIENTATION_DOWN:
                  _loc7_ = 1;
                  _loc8_ = 1;
                  break;
               case Constants.ORIENTATION_UP:
                  _loc7_ = -1;
                  _loc8_ = -1;
                  break;
               case Constants.ORIENTATION_LEFT:
                  _loc7_ = -1;
                  _loc8_ = 1;
                  break;
               case Constants.ORIENTATION_RIGHT:
                  _loc7_ = 1;
                  _loc8_ = -1;
            }
            _loc9_ = 0;
            while(_loc9_ < param2)
            {
               new MagicParticle(this,_loc5_ + _loc7_ * (_loc9_ + 1),_loc6_ + _loc8_ * (_loc9_ + 1),param1,uiAttack,param3 * _loc9_,param4);
               _loc9_++;
            }
         }
      }
      
      public function attackSpecialDruid() : void
      {
         var _loc1_:Number = this.buildingReference.tx;
         var _loc2_:Number = this.buildingReference.ty;
         if(this.iAnimation == Constants.ANIMATION_ATTACKING_SPECIAL1)
         {
            new MagicParticle(this,this.TargetElement.buildingReference.tx,this.TargetElement.buildingReference.ty,MagicParticle.MAGIC_TYPE_RAIZ,uiAttack,0);
            this.playShotAnimation();
         }
      }
      
      public function attackSpecialKing() : void
      {
         var _loc1_:Number = this.buildingReference.tx;
         var _loc2_:Number = this.buildingReference.ty;
         if(this.iAnimation == Constants.ANIMATION_ATTACKING_SPECIAL1)
         {
            switch(this.currentDirection)
            {
               case Constants.ORIENTATION_DOWN_RIGHT:
                  new MagicParticle(this,_loc1_ + 1,_loc2_,1,uiAttack,0);
                  new MagicParticle(this,_loc1_ + 2,_loc2_,1,uiAttack,10);
                  new MagicParticle(this,_loc1_ + 3,_loc2_,1,uiAttack,20);
                  new MagicParticle(this,_loc1_ + 4,_loc2_,1,uiAttack,30);
                  new MagicParticle(this,_loc1_ + 5,_loc2_,1,uiAttack,40);
                  break;
               case Constants.ORIENTATION_DOWN_LEFT:
                  new MagicParticle(this,_loc1_,_loc2_ + 1,1,uiAttack,0);
                  new MagicParticle(this,_loc1_,_loc2_ + 2,1,uiAttack,10);
                  new MagicParticle(this,_loc1_,_loc2_ + 3,1,uiAttack,20);
                  new MagicParticle(this,_loc1_,_loc2_ + 4,1,uiAttack,30);
                  new MagicParticle(this,_loc1_,_loc2_ + 5,1,uiAttack,40);
                  break;
               case Constants.ORIENTATION_UP_LEFT:
                  new MagicParticle(this,_loc1_ - 1,_loc2_,1,uiAttack,0);
                  new MagicParticle(this,_loc1_ - 2,_loc2_,1,uiAttack,10);
                  new MagicParticle(this,_loc1_ - 3,_loc2_,1,uiAttack,20);
                  new MagicParticle(this,_loc1_ - 4,_loc2_,1,uiAttack,30);
                  new MagicParticle(this,_loc1_ - 5,_loc2_,1,uiAttack,40);
                  break;
               case Constants.ORIENTATION_UP_RIGHT:
                  new MagicParticle(this,_loc1_,_loc2_ - 1,1,uiAttack,0);
                  new MagicParticle(this,_loc1_,_loc2_ - 2,1,uiAttack,10);
                  new MagicParticle(this,_loc1_,_loc2_ - 3,1,uiAttack,20);
                  new MagicParticle(this,_loc1_,_loc2_ - 4,1,uiAttack,30);
                  new MagicParticle(this,_loc1_,_loc2_ - 5,1,uiAttack,40);
                  break;
               case Constants.ORIENTATION_DOWN:
                  new MagicParticle(this,_loc1_ + 1,_loc2_ + 1,1,uiAttack,0);
                  new MagicParticle(this,_loc1_ + 2,_loc2_ + 2,1,uiAttack,10);
                  new MagicParticle(this,_loc1_ + 3,_loc2_ + 3,1,uiAttack,20);
                  new MagicParticle(this,_loc1_ + 4,_loc2_ + 4,1,uiAttack,30);
                  new MagicParticle(this,_loc1_ + 5,_loc2_ + 5,1,uiAttack,40);
                  break;
               case Constants.ORIENTATION_UP:
                  new MagicParticle(this,_loc1_ - 1,_loc2_ - 1,1,uiAttack,0);
                  new MagicParticle(this,_loc1_ - 2,_loc2_ - 2,1,uiAttack,10);
                  new MagicParticle(this,_loc1_ - 3,_loc2_ - 3,1,uiAttack,20);
                  new MagicParticle(this,_loc1_ - 4,_loc2_ - 4,1,uiAttack,30);
                  new MagicParticle(this,_loc1_ - 5,_loc2_ - 5,1,uiAttack,40);
                  break;
               case Constants.ORIENTATION_LEFT:
                  new MagicParticle(this,_loc1_ - 1,_loc2_ + 1,1,uiAttack,0);
                  new MagicParticle(this,_loc1_ - 2,_loc2_ + 2,1,uiAttack,10);
                  new MagicParticle(this,_loc1_ - 3,_loc2_ + 3,1,uiAttack,20);
                  new MagicParticle(this,_loc1_ - 4,_loc2_ + 4,1,uiAttack,30);
                  new MagicParticle(this,_loc1_ - 5,_loc2_ + 5,1,uiAttack,40);
                  break;
               case Constants.ORIENTATION_RIGHT:
                  new MagicParticle(this,_loc1_ + 1,_loc2_ - 1,1,uiAttack,0);
                  new MagicParticle(this,_loc1_ + 2,_loc2_ - 2,1,uiAttack,10);
                  new MagicParticle(this,_loc1_ + 3,_loc2_ - 3,1,uiAttack,20);
                  new MagicParticle(this,_loc1_ + 4,_loc2_ - 4,1,uiAttack,30);
                  new MagicParticle(this,_loc1_ + 5,_loc2_ - 5,1,uiAttack,40);
            }
         }
      }
      
      public function attackCircularPushInAir(param1:int, param2:int, param3:int, param4:Function = null, param5:int = 3) : void
      {
         this.attackCircularPushInAirAt(this.buildingReference.tx,this.buildingReference.ty,param1,param2,param3,param4,param5);
      }
      
      public function attackCircularPushInAirAt(param1:int, param2:int, param3:int, param4:int, param5:int, param6:Function = null, param7:int = 3) : void
      {
         var _loc9_:IsoFightingElement = null;
         var _loc8_:Array = Base.Iso.getNearestUnits(param1,param2,param3,param4,true,param6,this.PlayerID != Constants.PLAYER_SELF);
         for each(_loc9_ in _loc8_)
         {
            _loc9_.recibirAtaque(param5,this);
            if(_loc9_ is IsoUnit)
            {
               (_loc9_ as IsoUnit).pushInAir(this,param7);
            }
         }
      }
      
      public function onTimerReposition(param1:Event) : void
      {
         if(this.timerReposition != null)
         {
            this.timerReposition.stop();
         }
         this.unitReposicionada = false;
      }
      
      public function onTimerReAttacking(param1:Event) : void
      {
         if(this.timerReAttacking != null)
         {
            this.timerReAttacking.stop();
         }
         this.unitReAtacando = false;
      }
      
      public function updateMove() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:StaticData = null;
         var _loc4_:Object = null;
         var _loc5_:Object = null;
         var _loc6_:Array = null;
         var _loc7_:Object = null;
         var _loc8_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:Object = null;
         var _loc11_:int = 0;
         var _loc12_:IsoElement = null;
         var _loc13_:IsoUnit = null;
         var _loc14_:Number = NaN;
         var _loc15_:Number = NaN;
         var _loc16_:IsoElement = null;
         var _loc17_:Number = NaN;
         var _loc18_:Number = NaN;
         var _loc19_:Number = NaN;
         var _loc20_:Number = NaN;
         var _loc21_:int = 0;
         var _loc22_:int = 0;
         if(delegate != null && !delegate.namespace1::onUpdateMove(this) || this.Incapacitated)
         {
            return;
         }
         if((this.myMove[0] != 0 || this.myMove[1] != 0) && this.uiSpeed > 0)
         {
            this.bMoving = true;
            if(this.iIsoID == Base.Main.iDebugIsoID)
            {
               this.iIsoID;
            }
            if(this.myMove[0] != this.previousPathX || this.myMove[1] != this.previousPathY)
            {
               this.previousPathX = this.myMove[0];
               this.previousPathY = this.myMove[1];
               this.nextPathX = this.previousPathX;
               this.nextPathY = this.previousPathY;
            }
            else if(x == this.nextPathX && y == this.nextPathY || this.checkMapCenterUnit())
            {
               if(this.aNodes.length != 0)
               {
                  _loc5_ = {
                     "x":this.aNodes[0].x,
                     "y":this.aNodes[0].y
                  };
                  _loc6_ = new Array(2);
                  _loc6_[0] = this.myMove[0];
                  _loc6_[1] = this.myMove[1];
                  _loc4_ = Utils.TileToPixel(this.aNodes[0].x,this.aNodes[0].y);
                  this.myMove = [_loc4_.x,_loc4_.y];
                  this.aNodes.splice(0,1);
                  dispatchEvent(new Event(ENTER_TILE));
                  if(delegate != null && !delegate.namespace1::onEnterTile(this))
                  {
                     return;
                  }
                  _loc7_ = Utils.PixelToTile(this.myMove[0],this.myMove[1]);
                  _loc8_ = int(_loc7_.tx);
                  _loc9_ = int(_loc7_.ty);
                  _loc10_ = Base.Main.tileArray[_loc9_ * Config.EI_MAP_WIDTH + _loc8_];
                  if(_loc10_ != -1 && _loc10_.mc.buildingReference != null)
                  {
                     _loc11_ = int(_loc10_.mc.buildingReference.building.subcat_functional);
                     if(_loc10_.mc is IsoBuilding && _loc11_ != Constants.SUBCATFUNC_BUILDING_FARM && _loc11_ != Constants.SUBCATFUNC_BUILDING_DOOR || _loc11_ == Constants.SUBCATFUNC_BUILDING_DOOR && !_loc10_.mc.murallaAbierta)
                     {
                        if(!this.flying)
                        {
                           this.myMove[0] = 0;
                           this.myMove[1] = 0;
                           this.aNodes = new Array();
                        }
                     }
                  }
               }
               else if(this.aNodes.length == 0)
               {
                  this.myMove[0] = 0;
                  this.myMove[1] = 0;
                  this.bMoving = false;
                  this.iLastExplicitMoveX = this.buildingReference.tx;
                  this.iLastExplicitMoveY = this.buildingReference.ty;
                  this.iaIA.DestinyReached();
                  if(delegate != null)
                  {
                     delegate.namespace1::onStopMove(this);
                  }
                  if(this.bMovingToDoAction)
                  {
                     if(this.TargetElement != null && this.CanRepair(this.TargetElement) && Base.Iso.distance(this,this.TargetElement)[0] <= Config.DISTANCE_INTERACTION)
                     {
                        this.bGoingToRepairing = false;
                        this.bRepairing = true;
                     }
                     else if(this.TargetElement != null && this.CanGetInside(this.TargetElement,true) && Base.Iso.distance(this,this.TargetElement)[0] <= Config.DISTANCE_INTERACTION)
                     {
                        if(this.TargetElement.buildingReference.building.id == Constants.ID_BUILDING_STABLE_TRAINING && IsoBuilding(this.TargetElement).vUnitsContained.length >= 1 && (this.buildingReference.building.id == Constants.ID_UNIT_ARCHER_1 || this.buildingReference.building.id == Constants.ID_UNIT_ARCHER_2 || this.buildingReference.building.id == Constants.ID_UNIT_ARCHER_3 || this.buildingReference.building.id == Constants.ID_UNIT_ARCHER_4 || this.buildingReference.building.id == Constants.ID_UNIT_FOOTMAN_1 || this.buildingReference.building.id == Constants.ID_UNIT_FOOTMAN_2 || this.buildingReference.building.id == Constants.ID_UNIT_FOOTMAN_3 || this.buildingReference.building.id == Constants.ID_UNIT_FOOTMAN_4))
                        {
                           _loc12_ = this.TargetElement;
                           switch(this.buildingReference.building.id)
                           {
                              case Constants.ID_UNIT_ARCHER_1:
                                 _loc2_ = int(Constants.ID_UNIT_ARCHER1_MOUNTED);
                                 break;
                              case Constants.ID_UNIT_ARCHER_2:
                                 _loc2_ = int(Constants.ID_UNIT_ARCHER2_MOUNTED);
                                 break;
                              case Constants.ID_UNIT_ARCHER_3:
                                 _loc2_ = int(Constants.ID_UNIT_ARCHER3_MOUNTED);
                                 break;
                              case Constants.ID_UNIT_ARCHER_4:
                                 _loc2_ = int(Constants.ID_UNIT_ARCHER4_MOUNTED);
                                 break;
                              case Constants.ID_UNIT_FOOTMAN_1:
                                 _loc2_ = int(Constants.ID_UNIT_MOUNTED_1);
                                 break;
                              case Constants.ID_UNIT_FOOTMAN_2:
                                 _loc2_ = int(Constants.ID_UNIT_MOUNTED_2);
                                 break;
                              case Constants.ID_UNIT_FOOTMAN_3:
                                 _loc2_ = int(Constants.ID_UNIT_MOUNTED_3);
                                 break;
                              case Constants.ID_UNIT_FOOTMAN_4:
                                 _loc2_ = int(Constants.ID_UNIT_MOUNTED_4);
                           }
                           _loc3_ = StaticDataLibrary.api.getItem(_loc2_);
                           _loc13_ = IsoBuilding(this.TargetElement).vUnitsContained[0];
                           IsoBuilding(this.TargetElement).PopUnit(_loc13_,false,true,false);
                           _loc1_ = this.buildingReference.ty * Config.EI_MAP_WIDTH + this.buildingReference.tx;
                           Base.Commands.addCommand({
                              "cmd":Constants.CMD_POP_UNIT,
                              "args":[IsoBuilding(this.TargetElement).buildingReference.tx,IsoBuilding(this.TargetElement).buildingReference.ty,Base.Main.townID,_loc13_.buildingReference.building.id]
                           });
                           Base.Commands.addCommand({
                              "cmd":Constants.CMD_SELL,
                              "args":[this.iLastPosSentToServerX,this.iLastPosSentToServerY,this.buildingReference.building.id,Base.Main.townID,Constants.PARAM_DONT_MODIFY_RESOURCES,Constants.SELL_REASON_STABLES]
                           });
                           _loc14_ = this.buildingReference.tx;
                           _loc15_ = this.buildingReference.ty;
                           Base.Main.removeElementByBuildRef(this.buildingReference,true);
                           _loc16_ = Base.Main.addElement(_loc1_,_loc3_,true,false,this.PlayerID);
                           Base.Iso.dispatchEvent(new IsoElementEvent(IsoEngine.UNIT_TRAINED,_loc16_,_loc12_));
                           Base.Commands.addCommand({
                              "cmd":Constants.CMD_BUY,
                              "args":[_loc3_.id,_loc14_,_loc15_,1,Base.Main.townID,Constants.PARAM_DONT_MODIFY_RESOURCES,1,_loc3_.type]
                           });
                        }
                        else if(IsoBuilding(this.TargetElement).PushUnit(this))
                        {
                        }
                     }
                     else if(this.TargetElement != null && this.CanHarvest(this.TargetElement) && Base.Iso.distance(this,this.TargetElement)[0] <= Config.DISTANCE_INTERACTION)
                     {
                        this.bHarvesting = true;
                        IsoBuilding(this.TargetElement).PushUnit(this,false,false);
                        if(IsoBuilding(this.TargetElement).activation <= 0)
                        {
                           IsoBuilding(this.TargetElement).activation = IsoBuilding(this.TargetElement).iOriginalActivation;
                        }
                     }
                     this.bMovingToDoAction = false;
                  }
                  dispatchEvent(new Event(DESTINATION_REACHED));
               }
            }
            if(x != this.nextPathX || y != this.nextPathY)
            {
               _loc17_ = 1;
               _loc18_ = 1;
               _loc19_ = x;
               _loc20_ = y;
               if(Math.abs(y - this.nextPathY) > Math.abs(x - this.nextPathX))
               {
                  _loc17_ = Math.abs(x - this.nextPathX) / Math.abs(y - this.nextPathY);
               }
               else
               {
                  _loc18_ = Math.abs(y - this.nextPathY) / Math.abs(x - this.nextPathX);
               }
               if(Math.abs(x - this.nextPathX) > this.uiSpeed)
               {
                  if(x > this.nextPathX)
                  {
                     _loc19_ = x - this.uiSpeed * _loc17_;
                  }
                  else
                  {
                     _loc19_ = x + this.uiSpeed * _loc17_;
                  }
               }
               else
               {
                  _loc19_ = this.nextPathX;
               }
               if(Math.abs(y - this.nextPathY) > this.uiSpeed)
               {
                  if(y > this.nextPathY)
                  {
                     _loc20_ = y - this.uiSpeed * _loc18_;
                  }
                  else
                  {
                     _loc20_ = y + this.uiSpeed * _loc18_;
                  }
               }
               else
               {
                  _loc20_ = this.nextPathY;
               }
               if(this.buildingReference.building.id == Constants.ID_UNIT_SHIP || this.buildingReference.building.id == Constants.ID_UNIT_EAGLE || this.buildingReference.building.id == Constants.ID_UNIT_BOAT || this.buildingReference.building.id == Constants.ID_UNIT_ZEPPELIN)
               {
                  this.moveSpecialUnit();
                  this.centerMapOnUnit();
               }
               else
               {
                  x = _loc19_;
                  y = _loc20_;
               }
               _loc7_ = Utils.PixelToTile(this.x,this.y);
               _loc21_ = int(_loc7_.tx);
               _loc22_ = int(_loc7_.ty);
               if(this.buildingReference != null && (_loc21_ != this.buildingReference.tx || _loc22_ != this.buildingReference.ty))
               {
                  if(Base.Main.tileArray[this.buildingReference.ty * Config.EI_MAP_WIDTH + this.buildingReference.tx] != -1 && Base.Main.tileArray[this.buildingReference.ty * Config.EI_MAP_WIDTH + this.buildingReference.tx] != null && Base.Main.tileArray[this.buildingReference.ty * Config.EI_MAP_WIDTH + this.buildingReference.tx].mc == this)
                  {
                     Base.Main.tileArray[this.buildingReference.ty * Config.EI_MAP_WIDTH + this.buildingReference.tx] = -1;
                  }
                  if(Base.Main.tileArray[_loc22_ * Config.EI_MAP_WIDTH + _loc21_] == -1)
                  {
                     Base.Main.tileArray[_loc22_ * Config.EI_MAP_WIDTH + _loc21_] = this.buildingReference;
                  }
                  this.buildingReference.tx = _loc21_;
                  this.buildingReference.ty = _loc22_;
                  Utils.assignZIndex(this.buildingReference);
                  this.comprovarCambioVisibilidad();
                  checkVisible();
               }
            }
         }
         else
         {
            this.bMoving = false;
         }
      }
      
      public function cancelMovement() : void
      {
         this.myMove[0] = 0;
         this.myMove[1] = 0;
         this.aNodes.length = 0;
         this.iAnimation = Constants.ANIMATION_IDLE;
         this.bMoving = false;
         this.bMovingToDoAction = false;
         this.updateAnimation();
      }
      
      public function updateDirection() : void
      {
         if(bDead)
         {
            this.iAnimation = Constants.ANIMATION_DYING;
            this.updateAnimation();
         }
         else if(!this.Incapacitated && !this.animationLocked)
         {
            if(this.bHarvesting && TargetElement != null && TargetElement.buildingReference != null)
            {
               if(TargetElement.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_RESOURCE_TREE)
               {
                  if(this.iAnimation != Constants.ANIMATION_ATTACKING)
                  {
                     Base.Sound.playSfx(SoundManager.SFX_LUMBER,this);
                  }
                  this.iAnimation = Constants.ANIMATION_ATTACKING;
               }
               else
               {
                  if(this.iAnimation != Constants.ANIMATION_HARVESTING)
                  {
                     Base.Sound.playSfx(SoundManager.SFX_STONE,this);
                  }
                  this.iAnimation = Constants.ANIMATION_HARVESTING;
               }
               this.updateUnitDirectionTile(TargetElement.buildingReference.tx,TargetElement.buildingReference.ty);
            }
            else if(this.bRepairing && TargetElement != null && TargetElement.buildingReference != null)
            {
               this.iAnimation = Constants.ANIMATION_REPAIRING;
               this.updateUnitDirectionTile(TargetElement.buildingReference.tx,TargetElement.buildingReference.ty);
            }
            else if(this.bMoving)
            {
               this.iAnimation = Constants.ANIMATION_WALKING;
               this.updateUnitDirectionTilePixel(this.nextPathX,this.nextPathY);
            }
            else if(bAttacking && TargetElement != null && TargetElement.buildingReference != null)
            {
               if(this.bSpecialUnit)
               {
                  this.animationSpecialUnits();
               }
               else
               {
                  this.iAnimation = Constants.ANIMATION_ATTACKING;
               }
               this.updateUnitDirectionTile(TargetElement.buildingReference.tx,TargetElement.buildingReference.ty);
            }
            else
            {
               this.iAnimation = Constants.ANIMATION_IDLE;
               this.updateAnimation();
            }
         }
      }
      
      public function animationSpecialUnits() : void
      {
         this.numFramesAttacking += 2;
         if(this.iAnimation != Constants.ANIMATION_ATTACKING_SPECIAL1 && this.iAnimation != Constants.ANIMATION_ATTACKING_SPECIAL2 && this.iAnimation != Constants.ANIMATION_ATTACKING_SPECIAL3 && this.iAnimation != Constants.ANIMATION_ATTACKING)
         {
            this.iAnimation = Constants.ANIMATION_ATTACKING;
         }
         else if(this.iAnimation == Constants.ANIMATION_ATTACKING)
         {
            if(this.numFramesAttacking > this.arFramesSpecialAttackingInterval[this.lastSpecialAttack] && this.readyForSpecialAttack())
            {
               this.numFramesAttacking = 0;
               if(this.lastSpecialAttack == 0)
               {
                  this.iAnimation = Constants.ANIMATION_ATTACKING_SPECIAL1;
               }
               else if(this.lastSpecialAttack == 1)
               {
                  this.iAnimation = Constants.ANIMATION_ATTACKING_SPECIAL2;
               }
               else if(this.lastSpecialAttack == 2)
               {
                  this.iAnimation = Constants.ANIMATION_ATTACKING_SPECIAL3;
               }
               else if(this.lastSpecialAttack == 3)
               {
                  this.iAnimation = Constants.ANIMATION_ATTACKING_SPECIAL4;
               }
               else if(this.lastSpecialAttack == 4)
               {
                  this.iAnimation = Constants.ANIMATION_ATTACKING_SPECIAL5;
               }
               else if(this.lastSpecialAttack == 5)
               {
                  this.iAnimation = Constants.ANIMATION_ATTACKING_SPECIAL6;
               }
               else if(this.lastSpecialAttack == 6)
               {
                  this.iAnimation = Constants.ANIMATION_ATTACKING_SPECIAL7;
               }
               else if(this.lastSpecialAttack == 7)
               {
                  this.iAnimation = Constants.ANIMATION_ATTACKING_SPECIAL8;
               }
               else if(this.lastSpecialAttack == 8)
               {
                  this.iAnimation = Constants.ANIMATION_ATTACKING_SPECIAL9;
               }
            }
            else
            {
               this.iAnimation = Constants.ANIMATION_ATTACKING;
            }
         }
         else if(this.numFramesAttacking > this.arFramesSpecialAttackingDuration[this.lastSpecialAttack])
         {
            this.numFramesAttacking = 0;
            this.iAnimation = Constants.ANIMATION_ATTACKING;
            ++this.lastSpecialAttack;
            if(this.lastSpecialAttack > this.arFramesSpecialAttackingInterval.length - 1)
            {
               this.lastSpecialAttack = 0;
            }
         }
      }
      
      protected function readyForSpecialAttack() : Boolean
      {
         var units:Array = null;
         var elem:IsoFightingElement = null;
         if((this.iID == Constants.ID_UNIT_FURIOUS_DRAGON || this.iID == Constants.ID_UNIT_DRAGON_RED_BIG_PLAYER_DJ || this.iID == Constants.ID_UNIT_DRAGON_RED_BIG_PLAYER) && this.lastSpecialAttack == 0)
         {
            units = Base.Iso.getNearestUnits(this.buildingReference.tx,this.buildingReference.ty,this.iAttackRange,4,false,function(param1:IsoFightingElement, param2:int):Boolean
            {
               return param1 != null && param1 is IsoFightingElement && IsoFightingElement(param1).PlayerID == param2 && !param1.bDead;
            },this.PlayerID == Constants.PLAYER_ENEMY);
            for each(elem in units)
            {
               if(elem is IsoUnit)
               {
                  return true;
               }
            }
            ++this.lastSpecialAttack;
            return true;
         }
         return true;
      }
      
      public function checkStopHarvesting() : void
      {
         if(this.bHarvesting == true && this.TargetElement != null && this.TargetElement is IsoBuilding)
         {
            IsoBuilding(this.TargetElement).PopUnit(this,false,false,false);
            this.bHarvesting = false;
            this.TargetElement = null;
         }
      }
      
      public function reiniciarEstat() : void
      {
         this.bGoingToRepairing = false;
         this.bRepairing = false;
      }
      
      public function checkResetQueue() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:IsoInteractiveElement = null;
         if(!this.bHarvesting && !this.bMovingToDoAction && this.arNextResources.length > 0)
         {
            _loc2_ = int(this.arNextResources.length);
            _loc1_ = 0;
            while(_loc1_ < _loc2_)
            {
               _loc3_ = this.arNextResources[_loc1_];
               _loc3_.unmark(this);
               _loc1_++;
            }
            this.arNextResources.splice(0,this.arNextResources.length);
         }
      }
      
      public function setMove(param1:Number, param2:Number, param3:Number = -1, param4:Number = -1) : void
      {
         var _loc7_:Object = null;
         var _loc8_:Object = null;
         var _loc9_:Object = null;
         var _loc10_:int = 0;
         var _loc11_:int = 0;
         var _loc5_:Number = param1;
         var _loc6_:Number = param2;
         var _loc12_:Number = _loc5_;
         var _loc13_:Number = _loc6_;
         this.bCasEspecialAStar = false;
         if(this.delegate != null && this.bAttacking)
         {
            this.delegate.namespace1::onLeaveFight(this);
         }
         if(Base.Main.tutorialMode)
         {
            if(Base.Main.tutorial.getStep() == 4)
            {
               Base.Main.tutorial.nextStep();
            }
            else if(!(Base.Main.tutorial.getStep() == 25 || Base.Main.tutorial.getStep() == 26 || Base.Main.tutorial.getStep() == 31))
            {
               if(Base.Main.tutorial.getStep() != 2 && Base.Main.tutorial.getStep() != 12 && Base.Main.tutorial.getStep() != 5)
               {
                  return;
               }
            }
         }
         if(param3 != -1)
         {
            _loc12_ = param3;
         }
         if(param4 != -1)
         {
            _loc13_ = param4;
         }
         this.reiniciarEstat();
         if(!this.bDead)
         {
            if(this.buildingReference != null)
            {
               _loc7_ = Base.Main.tileArray[_loc6_ * Config.EI_MAP_WIDTH + _loc5_];
               if(Base.Main.tutorialMode && Base.Main.tutorial.getStep() == 25 && (_loc7_ == -1 || !this.CanGetInside(_loc7_.mc)))
               {
                  return;
               }
               if(Base.Main.tutorialMode && Base.Main.tutorial.getStep() == 31 && (_loc7_ == -1 || !this.CanHarvest(_loc7_.mc)))
               {
                  return;
               }
               if(_loc7_ != null && _loc7_ != -1 && _loc7_.mc is IsoInteractiveElement && !this.bIsCenterMapUnit)
               {
                  if(_loc7_.mc.PlayerID != this.PlayerID && _loc7_.mc.PlayerID != Constants.PLAYER_NEUTRAL)
                  {
                     this.bAttacking = true;
                     this.bMovingToDoAction = false;
                     this.checkStopHarvesting();
                     this.checkResetQueue();
                     this.TargetElement = Base.Main.tileArray[_loc6_ * Config.EI_MAP_WIDTH + _loc5_].mc;
                     if(Base.Main.tutorialMode && Base.Main.tutorial.getStep() == 12)
                     {
                        Base.Main.tutorial.nextStep();
                     }
                     Base.Main.objAstar.findPath(this.buildingReference.tx,this.buildingReference.ty,_loc12_,_loc13_,this,true);
                     if(Base.Main.bDebugAStar)
                     {
                        Base.Main.DebugDrawPath(Base.Main.objAstar.walkPath);
                     }
                     if((this.aNodes = Base.Main.objAstar.walkPath).length > 0)
                     {
                        _loc9_ = Utils.TileToPixel(this.aNodes[0].x,this.aNodes[0].y);
                        this.myMove = [_loc9_.x,_loc9_.y];
                        this.aNodes.splice(0,1);
                        this.aNodes.push({
                           "x":_loc12_,
                           "y":_loc13_
                        });
                        Speech.talkSentence(this,Speech.SITUATION_ACTION_ACKNOWLEDGED);
                     }
                     else
                     {
                        if(TargetElement != null && bAttacking)
                        {
                           TargetElement = null;
                        }
                        this.bCasEspecialAStar = true;
                     }
                  }
                  else if(this.CanGetInside(_loc7_.mc) || this.CanHarvest(_loc7_.mc) && !_loc7_.mc.bDead || this.CanRepair(_loc7_.mc))
                  {
                     if(Base.Main.tutorialMode && Base.Main.tutorial.getStep() == 5 && _loc7_.mc.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_RESOURCE_TREE)
                     {
                        Base.Main.tutorial.nextStep();
                     }
                     this.bAttacking = false;
                     this.bMovingToDoAction = true;
                     if(this.CanRepair(_loc7_.mc))
                     {
                        this.bGoingToRepairing = true;
                     }
                     this.checkStopHarvesting();
                     this.checkResetQueue();
                     this.TargetElement = _loc7_.mc;
                     if(Base.Iso.distance(this,this.TargetElement)[0] <= Config.DISTANCE_INTERACTION)
                     {
                        _loc9_ = Utils.TileToPixel(this.buildingReference.tx,this.buildingReference.ty);
                        this.myMove = [_loc9_.x,_loc9_.y];
                     }
                     else
                     {
                        _loc8_ = Base.Iso.encontrarTileProximaLibreParaEntrar(_loc5_,_loc6_,false,false,this.buildingReference.tx,this.buildingReference.ty);
                     }
                     if(_loc8_ != null && _loc8_.encontrado == true)
                     {
                        Base.Main.objAstar.findPath(this.buildingReference.tx,this.buildingReference.ty,_loc8_.tx,_loc8_.ty,this,true);
                        this.aNodes = Base.Main.objAstar.walkPath;
                        if(this.aNodes.length > 0)
                        {
                           if(Base.Main.bDebugAStar)
                           {
                              Base.Main.DebugDrawPath(Base.Main.objAstar.walkPath);
                           }
                           _loc9_ = Utils.TileToPixel(this.aNodes[0].x,this.aNodes[0].y);
                           this.myMove = [_loc9_.x,_loc9_.y];
                           this.aNodes.splice(0,1);
                           this.aNodes.push({
                              "x":_loc8_.tx,
                              "y":_loc8_.ty
                           });
                           Speech.talkSentence(this,Speech.SITUATION_ACTION_ACKNOWLEDGED);
                        }
                     }
                  }
                  else if(_loc7_.building.subcat_functional == Constants.SUBCATFUNC_UNIT_COW || _loc7_.building.subcat_functional == Constants.SUBCATFUNC_UNIT_HORSE || _loc7_.building.subcat_functional == Constants.SUBCATFUNC_UNIT_SHEEP || _loc7_.building.subcat_functional == Constants.SUBCATFUNC_UNIT_BOAR)
                  {
                     _loc8_ = Base.Iso.encontrarTileProximaLibreParaEntrar(_loc5_,_loc6_,false,false,this.buildingReference.tx,this.buildingReference.ty);
                     if(_loc8_.encontrado == true)
                     {
                        this.checkResetQueue();
                        Base.Main.objAstar.findPath(this.buildingReference.tx,this.buildingReference.ty,_loc8_.tx,_loc8_.ty,this,true);
                        this.aNodes = Base.Main.objAstar.walkPath;
                        if(this.aNodes.length > 0)
                        {
                           if(Base.Main.bDebugAStar)
                           {
                              Base.Main.DebugDrawPath(Base.Main.objAstar.walkPath);
                           }
                           _loc9_ = Utils.TileToPixel(this.aNodes[0].x,this.aNodes[0].y);
                           this.myMove = [_loc9_.x,_loc9_.y];
                           this.aNodes.splice(0,1);
                           this.aNodes.push({
                              "x":_loc8_.tx,
                              "y":_loc8_.ty
                           });
                           Speech.talkSentence(this,Speech.SITUATION_ACTION_ACKNOWLEDGED);
                        }
                     }
                  }
               }
               else
               {
                  if(Base.Main.tutorialMode && Base.Main.tutorial.getStep() == 12)
                  {
                     return;
                  }
                  if(this.buildingReference.building.id == Constants.ID_UNIT_EAGLE)
                  {
                     Base.Sound.playSfx(SoundManager.SFX_MOVEMENT_EAGLE,this);
                  }
                  else if(this.buildingReference.building.id == Constants.ID_UNIT_SHIP || this.buildingReference.building.id == Constants.ID_UNIT_BOAT)
                  {
                     Base.Sound.playSfx(SoundManager.SFX_MOVEMENT_SHIP,this);
                  }
                  else if(this.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_PET)
                  {
                     IAPet(this.iaIA).amo = null;
                  }
                  this.bMovingToDoAction = false;
                  this.bAttacking = false;
                  this.checkStopHarvesting();
                  this.checkResetQueue();
                  this.TargetElement = null;
                  this.iaIA.iState = IA.STATE_FORCE_MOVE;
                  Base.Main.objAstar.findPath(this.buildingReference.tx,this.buildingReference.ty,_loc12_,_loc13_,this,true);
                  if(Base.Main.bDebugAStar)
                  {
                     Base.Main.DebugDrawPath(Base.Main.objAstar.walkPath);
                  }
                  this.aNodes = Base.Main.objAstar.walkPath;
                  if(this.aNodes.length > 0)
                  {
                     _loc9_ = Utils.TileToPixel(this.aNodes[0].x,this.aNodes[0].y);
                     this.myMove = [_loc9_.x,_loc9_.y];
                     this.aNodes.splice(0,1);
                     this.aNodes.push({
                        "x":_loc12_,
                        "y":_loc13_
                     });
                     Speech.talkSentence(this,Speech.SITUATION_ACTION_ACKNOWLEDGED);
                  }
               }
            }
         }
      }
      
      public function comprovarCambioVisibilidad() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         if(!Base.Main.visibilidadCambiada)
         {
            _loc1_ = Base.Main.buildingArray.indexOf(this.buildingReference);
            Base.Main.buildingArray.sortOn("zIndex",Array.NUMERIC);
            _loc2_ = Base.Main.buildingArray.indexOf(this.buildingReference);
            if(_loc2_ != _loc1_)
            {
               Base.Main.visibilidadCambiada = true;
            }
         }
      }
      
      public function updateUnitDirectionTilePixel(param1:Number, param2:Number) : void
      {
         if(this.iIsoID == Base.Main.iDebugIsoID)
         {
            this.iIsoID;
         }
         if(Math.abs(param1 - x) < Config.EI_TILE_WIDTH_PIXELS / 3 && Math.abs(param2 - y) < Config.EI_TILE_HEIGHT_PIXELS / 3)
         {
            this.updateAnimation();
            return;
         }
         if(this.bIsCenterMapUnit)
         {
            this.updateDirectionCenterMapUnit(param1,param2);
            return;
         }
         this.currentDirection = this.getDirectionTo(param1,param2);
         this.updateAnimation();
      }
      
      public function getDirectionTo(param1:Number, param2:Number) : int
      {
         var _loc3_:int = 0;
         if(param1 > x)
         {
            if(param2 < y)
            {
               _loc3_ = Constants.ORIENTATION_UP_RIGHT;
            }
            else if(param2 > y)
            {
               _loc3_ = Constants.ORIENTATION_DOWN_RIGHT;
            }
            else
            {
               _loc3_ = Constants.ORIENTATION_RIGHT;
            }
         }
         else if(param1 < x)
         {
            if(param2 < y)
            {
               _loc3_ = Constants.ORIENTATION_UP_LEFT;
            }
            else if(param2 > y)
            {
               _loc3_ = Constants.ORIENTATION_DOWN_LEFT;
            }
            else
            {
               _loc3_ = Constants.ORIENTATION_LEFT;
            }
         }
         else if(param2 < y)
         {
            _loc3_ = Constants.ORIENTATION_UP;
         }
         else if(param2 > y)
         {
            _loc3_ = Constants.ORIENTATION_DOWN;
         }
         else
         {
            _loc3_ = this.currentDirection;
         }
         return _loc3_;
      }
      
      public function facesTo(param1:Number, param2:Number) : Boolean
      {
         var _loc3_:int = this.getDirectionTo(param1,param2);
         switch(this.currentDirection)
         {
            case Constants.ORIENTATION_UP:
               return !(_loc3_ == Constants.ORIENTATION_DOWN_RIGHT || _loc3_ == Constants.ORIENTATION_DOWN || _loc3_ == Constants.ORIENTATION_DOWN_LEFT);
            case Constants.ORIENTATION_UP_RIGHT:
               return !(_loc3_ == Constants.ORIENTATION_DOWN || _loc3_ == Constants.ORIENTATION_DOWN_LEFT || _loc3_ == Constants.ORIENTATION_LEFT);
            case Constants.ORIENTATION_RIGHT:
               return !(_loc3_ == Constants.ORIENTATION_UP_LEFT || _loc3_ == Constants.ORIENTATION_LEFT || _loc3_ == Constants.ORIENTATION_DOWN_LEFT);
            case Constants.ORIENTATION_DOWN_RIGHT:
               return !(_loc3_ == Constants.ORIENTATION_LEFT || _loc3_ == Constants.ORIENTATION_UP_LEFT || _loc3_ == Constants.ORIENTATION_UP);
            case Constants.ORIENTATION_DOWN:
               return !(_loc3_ == Constants.ORIENTATION_UP_LEFT || _loc3_ == Constants.ORIENTATION_UP || _loc3_ == Constants.ORIENTATION_UP_RIGHT);
            case Constants.ORIENTATION_DOWN_LEFT:
               return !(_loc3_ == Constants.ORIENTATION_UP || _loc3_ == Constants.ORIENTATION_UP_RIGHT || _loc3_ == Constants.ORIENTATION_RIGHT);
            case Constants.ORIENTATION_LEFT:
               return !(_loc3_ == Constants.ORIENTATION_UP_RIGHT || _loc3_ == Constants.ORIENTATION_RIGHT || _loc3_ == Constants.ORIENTATION_DOWN_RIGHT);
            case Constants.ORIENTATION_UP_LEFT:
               return !(_loc3_ == Constants.ORIENTATION_RIGHT || _loc3_ == Constants.ORIENTATION_DOWN_RIGHT || _loc3_ == Constants.ORIENTATION_DOWN);
            default:
               return false;
         }
      }
      
      public function updateAnimation() : void
      {
         var _loc1_:int = directionFrame(this.currentDirection);
         var _loc2_:Number = directionScaleX(this.currentDirection);
         if(this.iIsoID == Base.Main.iDebugIsoID)
         {
            this.iIsoID;
         }
         if(this.ghostBuilding != null)
         {
            if(this.buildingReference != null)
            {
               if(this.buildingReference.building.id == Constants.ID_UNIT_CLERIC_MONK && !this.bMoving)
               {
                  if(this.specialStatus == 1)
                  {
                     this.iAnimation = Constants.ANIMATION_ATTACKING_SPECIAL2;
                  }
                  else if(!bAttacking)
                  {
                     this.iAnimation = Constants.ANIMATION_IDLE;
                  }
               }
               if(this.buildingReference.building.id == Constants.ID_UNIT_BOSS_ROCKDRILLER && !this.bMoving)
               {
                  if(this.specialStatus == 1)
                  {
                     this.iAnimation = Constants.ANIMATION_WALKING;
                  }
               }
            }
            if(this.ghostBuilding.scaleX != _loc2_ || this.ghostBuilding.currentFrame != this.iAnimation * 5 + _loc1_)
            {
               this.ghostBuilding.gotoAndStop(this.iAnimation * 5 + _loc1_);
               this.ghostBuilding.scaleX = _loc2_;
               if(this.iconoSeleccionado != null)
               {
                  this.iconoSeleccionado.gotoAndStop(_loc1_);
                  this.iconoSeleccionado.scaleX = _loc2_;
               }
            }
         }
      }
      
      public function playShotAnimation() : void
      {
         var _loc1_:MovieClip = null;
         if(this.ghostBuilding != null && (this.ghostBuilding as MovieClip).numChildren > 0 && this.ghostBuilding.getChildAt(0) is MovieClip)
         {
            _loc1_ = MovieClip(this.ghostBuilding.getChildAt(0));
            _loc1_.gotoAndPlay(2);
         }
      }
      
      public function continueCurrentStateAnimation(param1:int = -1) : void
      {
         var _loc2_:MovieClip = this.getCurrentStateMovieClip();
         if(_loc2_)
         {
            _loc2_.gotoAndPlay(param1 == -1 ? _loc2_.currentFrame + 1 : param1);
         }
      }
      
      public function getCurrentStateMovieClip() : MovieClip
      {
         if(this.ghostBuilding.getChildAt(0) is MovieClip)
         {
            return MovieClip(this.ghostBuilding.getChildAt(0));
         }
         return null;
      }
      
      public function updateUnitDirectionTile(param1:int, param2:int) : void
      {
         var _loc3_:Object = Utils.TileToPixel(param1,param2);
         this.updateUnitDirectionTilePixel(_loc3_.x,_loc3_.y);
      }
      
      public function CanHarvest(param1:IsoInteractiveElement) : Boolean
      {
         var _loc2_:Boolean = false;
         if(!this.bDead && this.buildingReference != null)
         {
            if(this.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_PEASANT)
            {
               if(param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_RESOURCE_GOLD || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_RESOURCE_TREE || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_RESOURCE_STONE)
               {
                  _loc2_ = true;
               }
            }
         }
         return _loc2_;
      }
      
      public function CanGetInside(param1:IsoInteractiveElement, param2:Boolean = false, param3:Boolean = false) : Boolean
      {
         var _loc5_:Vector.<IsoUnit> = null;
         var _loc4_:Boolean = false;
         if(!this.bDead && !this.summoned && !this.convertedUnit)
         {
            if(param1 is IsoBuilding && this.buildingReference != null && param1.buildingReference != null && param1.PlayerID == this.PlayerID)
            {
               if(param1.buildingReference.building.id == Constants.ID_BUILDING_STABLE_TRAINING && IsoBuilding(param1).vUnitsContained.length >= 1 && (this.buildingReference.building.id == Constants.ID_UNIT_ARCHER_1 || this.buildingReference.building.id == Constants.ID_UNIT_ARCHER_2 || this.buildingReference.building.id == Constants.ID_UNIT_ARCHER_3 || this.buildingReference.building.id == Constants.ID_UNIT_ARCHER_4 || this.buildingReference.building.id == Constants.ID_UNIT_FOOTMAN_1 || this.buildingReference.building.id == Constants.ID_UNIT_FOOTMAN_2 || this.buildingReference.building.id == Constants.ID_UNIT_FOOTMAN_3 || this.buildingReference.building.id == Constants.ID_UNIT_FOOTMAN_4))
               {
                  _loc4_ = true;
               }
               else if(IsoBuilding(param1).vUnitsContained.length < param1.buildingReference.building.unit_capacity)
               {
                  if(param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_REFUGE || param1.buildingReference.building.id == Constants.ID_BUILDING_UNIT_WAREHOUSE)
                  {
                     _loc4_ = !this.convertedUnit;
                  }
                  else if(param1.buildingReference.building.id == Constants.ID_BUILDING_HATCHERY && (this.buildingReference.building.id == Constants.ID_UNIT_COW_WHITE || this.buildingReference.building.id == Constants.ID_UNIT_SHEEP_WHITE || this.buildingReference.building.id == Constants.ID_UNIT_HORSE || this.buildingReference.building.id == Constants.ID_UNIT_BOAR))
                  {
                     if(IsoBuilding(param1).vUnitsContained.length >= 1)
                     {
                        if(IsoBuilding(param1).vUnitsContained[0].buildingReference.building.id == this.buildingReference.building.id)
                        {
                           _loc4_ = true;
                        }
                     }
                     else
                     {
                        _loc4_ = true;
                     }
                  }
                  else if(param1.buildingReference.building.id == Constants.ID_BUILDING_SACRIFICE && this.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_SIEGE)
                  {
                     _loc4_ = true;
                  }
                  else if(this.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_PEASANT)
                  {
                     if(param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_MINE || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_MILL || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_FARM)
                     {
                        _loc4_ = true;
                     }
                  }
                  else if(this.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_COW)
                  {
                     if(param1.buildingReference.building.id == Constants.ID_BUILDING_RANCH_COW || param1.buildingReference.building.id == Constants.ID_BUILDING_RANCH_COW_2 || param1.buildingReference.building.id == Constants.ID_BUILDING_RANCH_COW_3)
                     {
                        _loc4_ = true;
                     }
                  }
                  else if(this.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_SHEEP)
                  {
                     if(param1.buildingReference.building.id == Constants.ID_BUILDING_RANCH_SHEEP || param1.buildingReference.building.id == Constants.ID_BUILDING_RANCH_SHEEP_2 || param1.buildingReference.building.id == Constants.ID_BUILDING_RANCH_SHEEP_3)
                     {
                        _loc4_ = true;
                     }
                  }
                  else if(this.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_BOAR)
                  {
                     if(param1.buildingReference.building.id == Constants.ID_BUILDING_TROLL_RANCH_BOAR_1 || param1.buildingReference.building.id == Constants.ID_BUILDING_TROLL_RANCH_BOAR_2 || param1.buildingReference.building.id == Constants.ID_BUILDING_TROLL_RANCH_BOAR_3)
                     {
                        _loc4_ = true;
                     }
                  }
                  else if(this.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_HORSE)
                  {
                     if(param1.buildingReference.building.id == Constants.ID_BUILDING_STABLE_TRAINING)
                     {
                        _loc4_ = true;
                     }
                  }
                  else if(param1.buildingReference.building.id == Constants.ID_BUILDING_FORTRESS_1)
                  {
                     _loc4_ = this.buildingReference.building.attack_range > 1 && this.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_SIEGE;
                  }
                  else if(param1.buildingReference.building.id == Constants.ID_BUILDING_DRAGON_TAMING)
                  {
                     if((Boolean(this.buildingReference.building.id == Constants.ID_UNIT_DRAGON_RIDER_1 || this.buildingReference.building.id == Constants.ID_UNIT_DRAGON_RIDER_2 || this.buildingReference.building.id == Constants.ID_UNIT_DRAGON_RIDER_3) || Boolean(Base.Items.globals.DRAGONS.hasOwnProperty(this.buildingReference.building.id))) && !summoned)
                     {
                        if(param2)
                        {
                           _loc5_ = IsoBuilding(param1).vUnitsContained;
                           if(_loc5_.length == 1 && PopupDragonTaming.dragonTamingFits(this.buildingReference.building.id,_loc5_[0].buildingReference.building.id) == PopupDragonTaming.MISSING_UNIT)
                           {
                              if(param3)
                              {
                                 Base.PopUp.alert(Language.getLiteral(Language.ALERT_DRAGON_RIDER_INCOMPLETE));
                              }
                           }
                           else
                           {
                              _loc4_ = true;
                           }
                        }
                        else
                        {
                           _loc4_ = true;
                        }
                     }
                  }
               }
            }
         }
         return _loc4_;
      }
      
      public function CanRepair(param1:IsoInteractiveElement) : Boolean
      {
         var _loc2_:Boolean = false;
         if(!this.bDead && this.buildingReference != null)
         {
            if(this.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_PEASANT)
            {
               if(param1 is IsoBuilding && this.buildingReference != null)
               {
                  if(IsoBuilding(param1).flamesState > Constants.FLAME_NONE)
                  {
                     _loc2_ = true;
                  }
               }
            }
         }
         return _loc2_;
      }
      
      public function say(param1:String, param2:Boolean = false) : void
      {
         if(param2 || Base.Main.bKC && this.bmd != null)
         {
            this.mcBubbleSpeech.sentence.text.autoSize = TextFieldAutoSize.LEFT;
            TextFieldUtil.setHTML(this.mcBubbleSpeech.sentence.text,param1);
            this.mcBubbleSpeech.contour.width = this.mcBubbleSpeech.sentence.text.width + 20;
            this.mcBubbleSpeech.sentence.text.autoSize = TextFieldAutoSize.NONE;
            this.mcBubbleSpeech.sentence.text.height = 50;
            this.mcBubbleSpeech.y = this.bmd != null ? -this.bmd.height : 0;
            this.mcBubbleSpeech.visible = true;
            this.mcBubbleSpeech.alpha = 1;
            this.tTimerSpeech.stop();
            this.tTimerSpeech.start();
         }
      }
      
      public function onTimerSpeech(param1:Event) : void
      {
         this.tTimerSpeech.stop();
         Tweener.addTween(this.mcBubbleSpeech,{
            "time":1,
            "alpha":0,
            "onComplete":this.onSpeechDisappear
         });
      }
      
      public function onSpeechDisappear() : void
      {
         this.mcBubbleSpeech.visible = false;
      }
      
      override public function destroy() : *
      {
         super.destroy();
         this.bHarvesting = false;
         this.bMovingToDoAction = false;
         this.TargetElement = null;
      }
      
      public function IA_Attack(param1:IsoFightingElement) : void
      {
         var _loc2_:Array = null;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         if(this.bDead || this.Incapacitated)
         {
            return;
         }
         if(!Base.Iso.isElementValidTarget(param1))
         {
            return;
         }
         this.bMovingToDoAction = false;
         this.bAttacking = true;
         this.checkStopHarvesting();
         this.TargetElement = param1;
         _loc4_ = int(Base.Iso.distance(this,param1)[0]);
         if(_loc4_ > this.iAttackRange)
         {
            _loc2_ = Base.Iso.getAttackFormationTiles(param1.buildingReference,[this.buildingReference]);
            if(_loc2_.length > 0)
            {
               if(!this.IA_Move(_loc2_[0].x,_loc2_[0].y))
               {
                  this.TargetElement = null;
               }
            }
         }
      }
      
      public function IA_Move(param1:int, param2:int) : Boolean
      {
         var _loc3_:Object = null;
         var _loc4_:Boolean = false;
         if(this.buildingReference == null || this.bDead || this.Incapacitated)
         {
            return false;
         }
         if(delegate != null && bAttacking)
         {
            delegate.namespace1::onLeaveFight(this);
         }
         this.reiniciarEstat();
         this.bMovingToDoAction = false;
         this.checkStopHarvesting();
         Base.Main.objAstar.findPath(this.buildingReference.tx,this.buildingReference.ty,param1,param2,this);
         if(Base.Main.bDebugAStar)
         {
            Base.Main.DebugDrawPath(Base.Main.objAstar.walkPath);
         }
         this.aNodes = Base.Main.objAstar.walkPath;
         if(this.aNodes.length > 0)
         {
            _loc3_ = Utils.TileToPixel(this.aNodes[0].x,this.aNodes[0].y);
            this.myMove = [_loc3_.x,_loc3_.y];
            this.aNodes.splice(0,1);
            this.aNodes.push({
               "x":param1,
               "y":param2
            });
            Speech.talkSentence(this,Speech.SITUATION_ACTION_ACKNOWLEDGED);
            _loc4_ = true;
            this.bCasEspecialAStar = false;
         }
         return _loc4_;
      }
      
      public function IA_MoveToDoAction(param1:int, param2:int, param3:IsoInteractiveElement) : Boolean
      {
         var _loc4_:Object = null;
         var _loc5_:Boolean = false;
         if(this.buildingReference == null || this.bDead || this.Incapacitated)
         {
            return false;
         }
         this.reiniciarEstat();
         this.bMovingToDoAction = true;
         this.checkStopHarvesting();
         if(this.CanRepair(param3))
         {
            this.bGoingToRepairing = true;
         }
         this.TargetElement = param3;
         Base.Main.objAstar.findPath(this.buildingReference.tx,this.buildingReference.ty,param1,param2,this);
         if(Base.Main.bDebugAStar)
         {
            Base.Main.DebugDrawPath(Base.Main.objAstar.walkPath);
         }
         this.aNodes = Base.Main.objAstar.walkPath;
         if(this.aNodes.length > 0)
         {
            _loc4_ = Utils.TileToPixel(this.aNodes[0].x,this.aNodes[0].y);
            this.myMove = [_loc4_.x,_loc4_.y];
            this.aNodes.splice(0,1);
            this.aNodes.push({
               "x":param1,
               "y":param2
            });
            Speech.talkSentence(this,Speech.SITUATION_ACTION_ACKNOWLEDGED);
            _loc5_ = true;
         }
         return _loc5_;
      }
      
      public function absorb(param1:IsoFightingElement, param2:Number = 0, param3:int = -1) : void
      {
         var _loc4_:Object = null;
         var _loc5_:Object = null;
         var _loc6_:Object = null;
         var _loc7_:int = 0;
         this.sigFinishedAbsorb = new Signal(IsoUnit);
         if(!this.Incapacitated && buildingReference.building != null && buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_BOSS && (!(this is IsoSpecialUnit) || !IsoSpecialUnit(this).isGiant))
         {
            if(_loc5_ == null)
            {
               _loc5_ = Base.Iso.VectorEntreTiles(param1.buildingReference.tx,param1.buildingReference.ty,this.buildingReference.tx,this.buildingReference.ty);
            }
            _loc5_.vx *= -1;
            _loc5_.vy *= -1;
            _loc7_ = int(Base.Iso.distance(this,param1)[0]);
            if(param3 != -1 && param3 >= _loc7_)
            {
               _loc7_ = param3;
            }
            if(_loc7_ <= 1)
            {
               _loc7_ = 1;
            }
            _loc4_ = Base.Iso.AplicarVectorATile(this.buildingReference.tx,this.buildingReference.ty,_loc5_.vx,_loc5_.vy,_loc7_);
            _loc4_ = Base.Iso.encontrarTileProximaLibre(_loc4_.tx,_loc4_.ty);
            if(Boolean(_loc4_.encontrado) && !Maps.tileOcupada2(_loc4_.tx,_loc4_.ty))
            {
               this.canBePushedInAir = false;
               this.Incapacitated = true;
               _loc6_ = Utils.TileToPixel(_loc4_.tx,_loc4_.ty);
               if(param2 == 0)
               {
                  Tweener.addTween(this,{
                     "x":_loc6_.x,
                     "y":_loc6_.y,
                     "time":1,
                     "transition":"easeInOutCubic",
                     "onComplete":this.finishAbsorb
                  });
               }
               else
               {
                  Tweener.addTween(this,{
                     "x":_loc6_.x,
                     "time":1,
                     "transition":"easeInOutCubic",
                     "onComplete":this.finishAbsorb
                  });
                  Tweener.addTween(this.bmd,{
                     "y":_loc6_.y - param2,
                     "time":1,
                     "transition":"easeInOutCubic"
                  });
               }
            }
         }
      }
      
      private function finishAbsorb() : void
      {
         this.canBePushedInAir = true;
         this.Incapacitated = false;
         this.sigFinishedAbsorb.dispatch(this);
      }
      
      public function absorbAndDrop(param1:IsoElement) : void
      {
         var _loc2_:Object = null;
         var _loc3_:Object = null;
         var _loc4_:Object = null;
         var _loc5_:int = 0;
         this.sigFinishedAbsorb = new Signal(IsoUnit);
         this.sigFinishedAbsorbAndDrop = new Signal(IsoUnit);
         if(!this.Incapacitated && buildingReference.building != null && buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_BOSS && (!(this is IsoSpecialUnit) || !IsoSpecialUnit(this).isGiant))
         {
            if(_loc3_ == null)
            {
               _loc3_ = Base.Iso.VectorEntreTiles(param1.buildingReference.tx,param1.buildingReference.ty,this.buildingReference.tx,this.buildingReference.ty);
            }
            _loc3_.vx *= -1;
            _loc3_.vy *= -1;
            _loc5_ = int(Base.Iso.distance(this,param1)[0]);
            _loc5_ = _loc5_ / 2;
            if(_loc5_ <= 1)
            {
               _loc5_ = 1;
            }
            _loc2_ = Base.Iso.AplicarVectorATile(this.buildingReference.tx,this.buildingReference.ty,_loc3_.vx,_loc3_.vy,_loc5_);
            _loc2_ = Base.Iso.encontrarTileProximaLibre(_loc2_.tx,_loc2_.ty);
            if(Boolean(_loc2_.encontrado) && !Maps.tileOcupada2(_loc2_.tx,_loc2_.ty))
            {
               this.canBePushedInAir = false;
               this.Incapacitated = true;
               _loc4_ = Utils.TileToPixel(_loc2_.tx,_loc2_.ty);
               Tweener.addTween(this.bmd,{
                  "y":-400,
                  "time":1,
                  "transition":"easeInCubic",
                  "onComplete":this.drop
               });
               Tweener.addTween(this,{
                  "x":_loc4_.x,
                  "y":_loc4_.y,
                  "time":1,
                  "transition":"easeInCubic"
               });
            }
         }
      }
      
      private function drop() : void
      {
         this.sigFinishedAbsorb.dispatch(this);
         Tweener.addTween(this.bmd,{
            "y":0,
            "time":0.5,
            "transition":"easeInCubic",
            "onComplete":this.finishAbsorbAndDrop
         });
      }
      
      private function finishAbsorbAndDrop() : void
      {
         this.canBePushedInAir = true;
         this.Incapacitated = false;
         this.sigFinishedAbsorbAndDrop.dispatch(this);
      }
      
      public function absorbAndKill(param1:IsoFightingElement) : void
      {
         var oTile:Object = null;
         var oVector:Object = null;
         var oPix:Object = null;
         var _eAbsorber:IsoFightingElement = param1;
         if(!this.Incapacitated && buildingReference.building != null && buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_BOSS && (!(this is IsoSpecialUnit) || !IsoSpecialUnit(this).isGiant))
         {
            this.canBePushedInAir = false;
            this.Incapacitated = true;
            oPix = Utils.TileToPixel(_eAbsorber.buildingReference.tx,_eAbsorber.buildingReference.ty);
            Tweener.addTween(this.bmd,{
               "y":-400,
               "time":0.75,
               "transition":"easeInCubic",
               "onComplete":function(param1:IsoElement, param2:IsoFightingElement):void
               {
                  Tweener.addTween(param1.bmd,{
                     "y":-100,
                     "time":0.75,
                     "transition":"easeInCubic",
                     "onComplete":finishedAbsorbAndKill,
                     "onCompleteParams":[param2]
                  });
               },
               "onCompleteParams":[this,_eAbsorber]
            });
            Tweener.addTween(this,{
               "x":oPix.x,
               "y":oPix.y,
               "time":1,
               "transition":"easeInCubic"
            });
            Tweener.addTween(this,{
               "alpha":0,
               "delay":0.75,
               "time":0.75,
               "transition":"linear"
            });
         }
      }
      
      private function finishedAbsorbAndKill(param1:IsoFightingElement) : void
      {
         this.Incapacitated = false;
         this.canBePushedInAir = true;
         kill(param1);
      }
      
      public function absorbAndPush(param1:IsoElement, param2:int, param3:Object = null, param4:Number = 1, param5:Number = 1, param6:Number = -400) : void
      {
         var _loc7_:Object = null;
         var _loc8_:Object = null;
         var _loc9_:int = 0;
         this.sigFinishedAbsorb = new Signal(IsoUnit);
         if(!this.Incapacitated && buildingReference.building != null && buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_BOSS && (!(this is IsoSpecialUnit) || !IsoSpecialUnit(this).isGiant))
         {
            if(param3 == null)
            {
               param3 = Base.Iso.VectorEntreTiles(param1.buildingReference.tx,param1.buildingReference.ty,this.buildingReference.tx,this.buildingReference.ty);
            }
            param3.vx *= -1;
            param3.vy *= -1;
            _loc9_ = int(Base.Iso.distance(this,param1)[0]);
            _loc9_ = _loc9_ / 2;
            if(_loc9_ <= 1)
            {
               _loc9_ = 1;
            }
            _loc7_ = Base.Iso.AplicarVectorATile(this.buildingReference.tx,this.buildingReference.ty,param3.vx,param3.vy,_loc9_);
            _loc7_ = Base.Iso.encontrarTileProximaLibre(_loc7_.tx,_loc7_.ty);
            if(Boolean(_loc7_.encontrado) && !Maps.tileOcupada2(_loc7_.tx,_loc7_.ty))
            {
               this.canBePushedInAir = false;
               this.Incapacitated = true;
               _loc8_ = Utils.TileToPixel(_loc7_.tx,_loc7_.ty);
               Tweener.addTween(this.bmd,{
                  "y":param6,
                  "time":1,
                  "transition":"easeInCubic",
                  "onComplete":this.finished_absorb,
                  "onCompleteParams":[param1,param2]
               });
               Tweener.addTween(this,{
                  "x":_loc8_.x,
                  "y":_loc8_.y,
                  "time":1,
                  "transition":"easeInCubic"
               });
            }
         }
      }
      
      public function push(param1:IsoElement, param2:int) : void
      {
         var _loc3_:Object = null;
         var _loc4_:Object = null;
         var _loc5_:Object = null;
         var _loc6_:int = 0;
         this.sigFinishedAbsorb = new Signal(IsoUnit);
         if(!this.Incapacitated && buildingReference.building != null && buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_BOSS && (!(this is IsoSpecialUnit) || !IsoSpecialUnit(this).isGiant))
         {
            if(_loc4_ == null)
            {
               _loc4_ = Base.Iso.VectorEntreTiles(param1.buildingReference.tx,param1.buildingReference.ty,this.buildingReference.tx,this.buildingReference.ty);
            }
            _loc6_ = param2;
            if(_loc6_ <= 1)
            {
               _loc6_ = 1;
            }
            _loc3_ = Base.Iso.AplicarVectorATile(this.buildingReference.tx,this.buildingReference.ty,_loc4_.vx,_loc4_.vy,_loc6_);
            _loc3_ = Base.Iso.encontrarTileProximaLibre(_loc3_.tx,_loc3_.ty);
            if(Boolean(_loc3_.encontrado) && !Maps.tileOcupada2(_loc3_.tx,_loc3_.ty))
            {
               this.canBePushedInAir = false;
               this.Incapacitated = true;
               _loc5_ = Utils.TileToPixel(_loc3_.tx,_loc3_.ty);
               Tweener.addTween(this,{
                  "x":_loc5_.x,
                  "y":_loc5_.y,
                  "time":1,
                  "transition":"easeInOutCubic",
                  "onComplete":this.finished_push
               });
            }
         }
      }
      
      private function finished_push() : void
      {
         this.Incapacitated = false;
         this.canBePushedInAir = true;
      }
      
      private function finished_absorb(param1:IsoElement, param2:int) : void
      {
         this.sigFinishedAbsorb.dispatch(this);
         this.Incapacitated = false;
         this.canBePushedInAir = true;
         this.pushInAir(param1,param2,null,0.5,1,-400);
      }
      
      public function pushInAir(param1:IsoElement, param2:int, param3:Object = null, param4:Number = 1, param5:Number = 1, param6:int = -150) : void
      {
         var _loc7_:int = 0;
         var _loc8_:Object = null;
         var _loc9_:Object = null;
         var _loc10_:int = 0;
         var _loc11_:int = 0;
         var _loc12_:Array = null;
         var _loc14_:Object = null;
         var _loc13_:int = 75 / Base.Main.currentZoom;
         if(this.isEnlarged || !this.canBePushedInAir)
         {
            return;
         }
         if(!this.Incapacitated && buildingReference.building != null && buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_BOSS && (!(this is IsoSpecialUnit) || !IsoSpecialUnit(this).isGiant))
         {
            this.sigFinishedPushInAir = new Signal(IsoUnit);
            if(param3 == null)
            {
               param3 = Base.Iso.VectorEntreTiles(param1.buildingReference.tx,param1.buildingReference.ty,this.buildingReference.tx,this.buildingReference.ty);
            }
            if(isNaN(param3.vx) || isNaN(param3.vy))
            {
               param3.vx = Math.random();
               param3.vy = Math.random();
            }
            _loc9_ = Base.Iso.AplicarVectorATile(this.buildingReference.tx,this.buildingReference.ty,param3.vx,param3.vy,param2 / 2);
            if(_loc9_.tx <= 0)
            {
               _loc9_.tx = 0;
            }
            if(_loc9_.tx > Config.EI_MAP_WIDTH - 1)
            {
               _loc9_.tx = Config.EI_MAP_WIDTH - 1;
            }
            if(_loc9_.ty <= 0)
            {
               _loc9_.ty = 0;
            }
            if(_loc9_.ty > Config.EI_MAP_HEIGHT - 1)
            {
               _loc9_.ty = Config.EI_MAP_HEIGHT - 1;
            }
            _loc10_ = int(_loc9_.tx);
            _loc11_ = int(_loc9_.ty);
            _loc9_ = Base.Iso.AplicarVectorATile(this.buildingReference.tx,this.buildingReference.ty,param3.vx,param3.vy,param2);
            _loc9_ = Base.Iso.encontrarTileProximaLibre(_loc9_.tx,_loc9_.ty);
            if(Boolean(_loc9_.encontrado) && !Maps.tileOcupada2(_loc9_.tx,_loc9_.ty))
            {
               this.Incapacitated = true;
               if(_loc9_.tx <= 0)
               {
                  _loc9_.tx = 0;
               }
               if(_loc9_.tx > Config.EI_MAP_WIDTH - 1)
               {
                  _loc9_.tx = Config.EI_MAP_WIDTH - 1;
               }
               if(_loc9_.ty <= 0)
               {
                  _loc9_.ty = 0;
               }
               if(_loc9_.ty > Config.EI_MAP_HEIGHT - 1)
               {
                  _loc9_.ty = Config.EI_MAP_HEIGHT - 1;
               }
               this.landingTx = _loc9_.tx;
               this.landingTy = _loc9_.ty;
               if(this.mcShadow == null)
               {
                  this.mcShadow = new ShadowMC();
                  this.addChildAt(this.mcShadow,0);
               }
               _loc8_ = Utils.TileToPixel(this.landingTx,this.landingTy);
               _loc14_ = {"height":-_loc13_};
               this.pushInAirTime = param4;
               this.pushInAirScaleTo = param5;
               Tweener.addTween(this.bmd,{
                  "y":param6,
                  "time":this.pushInAirTime / 2,
                  "transition":"easeOutCubic",
                  "onComplete":this.moveDownBmd
               });
               Tweener.addTween(this,{
                  "x":_loc8_.x,
                  "y":_loc8_.y,
                  "time":this.pushInAirTime,
                  "transition":"linear"
               });
               if(this.pushInAirTimer)
               {
                  this.pushInAirTimer.stop();
               }
               this.pushInAirTimer = new Timer(this.pushInAirTime * 1000,1);
               this.pushInAirTimer.addEventListener(TimerEvent.TIMER_COMPLETE,this.pushInAirEnd);
               this.pushInAirTimer.start();
               if(param5 != 1)
               {
                  Tweener.addTween(this.bmd.getChildAt(0),{
                     "scaleX":param5,
                     "scaleY":param5,
                     "time":this.pushInAirTime / 2,
                     "transition":"linear"
                  });
               }
            }
         }
      }
      
      public function moveDownBmd() : void
      {
         Tweener.addTween(this.bmd,{
            "y":0,
            "time":this.pushInAirTime / 2,
            "transition":"easeInCubic"
         });
         if(this.pushInAirScaleTo != 1)
         {
            Tweener.addTween(this.bmd.getChildAt(0),{
               "scaleX":1,
               "scaleY":1,
               "time":this.pushInAirTime / 2,
               "transition":"linear"
            });
         }
      }
      
      public function pushInAirEnd(param1:Event = null) : void
      {
         var _loc2_:int = 0;
         if(this.buildingReference != null)
         {
            _loc2_ = this.landingTy * Config.EI_MAP_WIDTH + this.landingTx;
            Base.Main.tileArray[this.buildingReference.ty * Config.EI_MAP_WIDTH + this.buildingReference.tx] = -1;
            Base.Main.tileArray[_loc2_] = this.buildingReference;
            this.buildingReference.tx = this.landingTx;
            this.buildingReference.ty = this.landingTy;
            this.iLastExplicitMoveX = this.buildingReference.tx;
            this.iLastExplicitMoveY = this.buildingReference.ty;
            Utils.assignZIndex(this.buildingReference);
         }
         this.myMove[0] = 0;
         this.myMove[1] = 0;
         this.aNodes = new Array();
         this.comprovarCambioVisibilidad();
         checkVisible();
         this.Incapacitated = false;
         if(this.mcShadow != null)
         {
            this.removeChild(this.mcShadow);
            this.mcShadow = null;
         }
         this.iaIA.DestinyReached();
         if(this.sigFinishedPushInAir != null)
         {
            this.sigFinishedPushInAir.dispatch(this);
            this.sigFinishedPushInAir.removeAll();
            this.sigFinishedPushInAir = null;
         }
      }
      
      public function pushInAirVertical(param1:Number = -25, param2:Number = 0.25, param3:Boolean = false) : void
      {
         this.Incapacitated = param3;
         this.canBePushedInAir = false;
         Tweener.addTween(this.bmd,{
            "y":param1,
            "time":param2,
            "transition":"easeOutCubic",
            "onComplete":this.moveDownBmdVertical,
            "onCompleteParams":[param2]
         });
      }
      
      public function moveDownBmdVertical(param1:Number) : void
      {
         this.Incapacitated = false;
         this.canBePushedInAir = true;
         Tweener.addTween(this.bmd,{
            "y":0,
            "time":param1,
            "transition":"easeInCubic"
         });
      }
      
      public function get Incapacitated() : Boolean
      {
         return this.bIncapacitated_;
      }
      
      public function set Incapacitated(param1:Boolean) : void
      {
         if(this.bIncapacitated_ && !param1)
         {
            TargetElement = null;
         }
         this.bIncapacitated_ = param1;
      }
      
      public function centerMapOnUnit() : void
      {
         var _loc4_:Number = NaN;
         var _loc5_:Number = NaN;
         var _loc1_:Number = this.x * Base.Main.currentZoom + Base.Main.buildingLayer.x;
         var _loc2_:Number = this.y * Base.Main.currentZoom + Base.Main.buildingLayer.y;
         var _loc3_:Number = 200;
         if(this.buildingReference.building.id == Constants.ID_UNIT_EAGLE)
         {
            _loc2_ = (this.y - this.bmd.height / 3) * Base.Main.currentZoom + Base.Main.buildingLayer.y;
         }
         if(_loc1_ < _loc3_ || _loc1_ > Base.Main.getStage().stageWidth - _loc3_ || _loc2_ < _loc3_ || _loc2_ > Base.Main.getStage().stageHeight - 120 - _loc3_)
         {
            _loc4_ = Base.Main.getStage().stageWidth / 2 - _loc1_;
            _loc5_ = Base.Main.getStage().stageHeight / 2 - _loc2_;
            Base.Main.moveMap(_loc4_,_loc5_);
         }
      }
      
      public function moveSpecialUnit() : void
      {
         if(this.buildingReference.building.id == Constants.ID_UNIT_BOAT)
         {
            this.uiSpeed = 7;
         }
         else
         {
            this.uiSpeed = 10;
         }
         var _loc1_:Number = 1;
         var _loc2_:Number = 1;
         var _loc3_:Number = x;
         var _loc4_:Number = y;
         var _loc5_:Boolean = false;
         var _loc6_:Boolean = false;
         var _loc7_:Boolean = false;
         if(Math.abs(y - this.nextPathY) > Math.abs(x - this.nextPathX))
         {
            _loc1_ = Math.abs(x - this.nextPathX) / Math.abs(y - this.nextPathY);
         }
         else
         {
            _loc2_ = Math.abs(y - this.nextPathY) / Math.abs(x - this.nextPathX);
         }
         if(x > this.nextPathX)
         {
            _loc3_ = x - this.uiSpeed * _loc1_;
            _loc6_ = true;
         }
         else if(x < this.nextPathX)
         {
            _loc3_ = x + this.uiSpeed * _loc1_;
            _loc6_ = false;
         }
         if(y > this.nextPathY)
         {
            _loc4_ = y - this.uiSpeed * _loc2_;
            _loc7_ = true;
         }
         else if(y < this.nextPathY)
         {
            _loc4_ = y + this.uiSpeed * _loc2_;
            _loc7_ = false;
         }
         x = _loc3_;
         y = _loc4_;
         this.ajusteX = false;
         this.ajusteY = false;
         if(x > this.nextPathX && !_loc6_)
         {
            this.ajusteX = true;
            this.nextPathX = x;
         }
         else if(x < this.nextPathX && _loc6_)
         {
            this.ajusteX = true;
            this.nextPathX = x;
         }
         if(y > this.nextPathY && !_loc7_)
         {
            this.ajusteY = true;
            this.nextPathY = y;
         }
         else if(y < this.nextPathY && _loc7_)
         {
            this.ajusteY = true;
            this.nextPathY = y;
         }
      }
      
      public function checkMapCenterUnit() : Boolean
      {
         var _loc1_:Object = null;
         var _loc2_:Object = null;
         if(this.bIsCenterMapUnit)
         {
            _loc1_ = Utils.PixelToTile(this.nextPathX,this.nextPathY);
            _loc2_ = Utils.PixelToTile(x,y);
            if(_loc1_.tx == _loc2_.tx && _loc1_.ty == _loc2_.ty)
            {
               return true;
            }
            return false;
         }
         return false;
      }
      
      public function updateDirectionCenterMapUnit(param1:Number, param2:Number) : void
      {
         var _loc3_:int = 0;
         if(Math.abs(param1 - x) < 3)
         {
            this.ajusteX = true;
         }
         if(Math.abs(param2 - y) < 3)
         {
            this.ajusteY = true;
         }
         if(param1 > x && !this.ajusteX)
         {
            if(param2 < y && !this.ajusteY)
            {
               _loc3_ = Constants.ORIENTATION_UP_RIGHT;
            }
            else if(param2 > y && !this.ajusteY)
            {
               _loc3_ = Constants.ORIENTATION_DOWN_RIGHT;
            }
            else
            {
               _loc3_ = Constants.ORIENTATION_RIGHT;
            }
         }
         else if(param1 < x && !this.ajusteX)
         {
            if(param2 < y && !this.ajusteY)
            {
               _loc3_ = Constants.ORIENTATION_UP_LEFT;
            }
            else if(param2 > y && !this.ajusteY)
            {
               _loc3_ = Constants.ORIENTATION_DOWN_LEFT;
            }
            else
            {
               _loc3_ = Constants.ORIENTATION_LEFT;
            }
         }
         else if(param2 < y && !this.ajusteY)
         {
            _loc3_ = Constants.ORIENTATION_UP;
         }
         else if(param2 > y && !this.ajusteY)
         {
            _loc3_ = Constants.ORIENTATION_DOWN;
         }
         else
         {
            _loc3_ = this.currentDirection;
         }
         this.currentDirection = _loc3_;
         this.updateAnimation();
      }
      
      public function explode() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:Object = null;
         var _loc6_:Number = NaN;
         _loc4_ = this.buildingReference.ty * Config.EI_MAP_WIDTH + this.buildingReference.tx;
         this.recibirAtaque(500,this);
         Base.Sound.playSfx(SoundManager.SFX_ATTACK_CANNON,this);
         _loc2_ = -2;
         while(_loc2_ <= 2)
         {
            _loc1_ = -2;
            while(_loc1_ <= 2)
            {
               _loc3_ = _loc4_ + _loc2_ * Config.EI_MAP_WIDTH + _loc1_;
               _loc5_ = Base.Main.tileArray[_loc3_];
               if(_loc5_ != -1 && _loc5_ != null && _loc5_.mc != null)
               {
                  if(_loc5_.mc is IsoUnit)
                  {
                     if(IsoUnit(_loc5_.mc).buildingReference.building.id == Constants.ID_UNIT_KAMIKAZE && !IsoUnit(_loc5_.mc).bDead)
                     {
                        _loc6_ = Math.random() * 0.5;
                        Tweener.addTween(this,{
                           "scaleX":0.99,
                           "time":_loc6_,
                           "transition":"linear",
                           "onComplete":IsoUnit(_loc5_.mc).explode
                        });
                     }
                     else
                     {
                        if(_loc1_ != 0 && _loc2_ != 0)
                        {
                           IsoUnit(_loc5_.mc).pushInAir(this,4);
                        }
                        IsoUnit(_loc5_.mc).recibirAtaque(500,this);
                     }
                  }
                  else if(_loc5_.mc is IsoBuilding)
                  {
                     IsoBuilding(_loc5_.mc).recibirAtaque(500,this);
                  }
               }
               _loc1_++;
            }
            _loc2_++;
         }
      }
      
      public function stun(param1:IsoElement = null, param2:int = 4) : void
      {
         var _loc3_:int = 100;
         if(this.isEnlarged)
         {
            return;
         }
         if(!this.Incapacitated && buildingReference.building != null && buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_BOSS && buildingReference.building.population < param2)
         {
            this.Incapacitated = true;
            this.iAnimation = Constants.ANIMATION_DYING;
            this.updateAnimation();
            if(this.mcShadow == null)
            {
               this.mcShadow = new ShadowMC();
               this.addChildAt(this.mcShadow,0);
               this.mcShadow.y = Config.EI_TILE_HEIGHT_PIXELS / 2;
            }
            Tweener.addTween(this.bmd,{
               "y":-_loc3_,
               "time":0.5,
               "transition":"easeOutCubic",
               "onComplete":this.stunFall
            });
         }
      }
      
      protected function stunFall() : void
      {
         var _loc1_:int = 100;
         Tweener.addTween(this.bmd,{
            "y":0,
            "time":0.5,
            "transition":"easeOutBounce",
            "onComplete":this.stunFloor
         });
      }
      
      protected function stunFloor() : void
      {
         if(this.mcShadow != null)
         {
            this.removeChild(this.mcShadow);
            this.mcShadow = null;
         }
         Tweener.addTween(this,{
            "y":this.y + 0.1,
            "time":1.5,
            "transition":"linear",
            "onComplete":this.stunOver
         });
      }
      
      protected function stunOver() : void
      {
         this.Incapacitated = false;
      }
      
      public function incinerate(param1:IsoFightingElement, param2:Number, param3:int, param4:int, param5:Boolean = false, param6:int = 0, param7:int = 0) : void
      {
         var timer:Timer;
         var fire:MovieClip = null;
         var self:IsoUnit = null;
         var attacker:IsoFightingElement = param1;
         var damagePerTick:Number = param2;
         var ticks:int = param3;
         var tickInterval:int = param4;
         var fixFlameInsideChild:Boolean = param5;
         var flamesInsideOffsetX:int = param6;
         var flamesInsideOffsetY:int = param7;
         if(this.isIncinerating || !this.canBeIncinerated)
         {
            return;
         }
         timer = new Timer(tickInterval,ticks);
         fire = this.FireUnitMC.newInstance() as MovieClip;
         self = this;
         timer.addEventListener(TimerEvent.TIMER,function(param1:TimerEvent):void
         {
            doIncinerate(self,attacker,damagePerTick);
         });
         timer.addEventListener(TimerEvent.TIMER_COMPLETE,function(param1:TimerEvent):void
         {
            onIncinerateEnd(self,fire,fixFlameInsideChild);
         });
         if(fixFlameInsideChild)
         {
            fire.x += flamesInsideOffsetX;
            fire.y += flamesInsideOffsetY;
            if(this.ghostBuilding is MovieClip)
            {
               if(MovieClip(this.ghostBuilding).numChildren > 0)
               {
                  if(this.ghostBuilding.getChildAt(0) is MovieClip)
                  {
                     MovieClip(this.ghostBuilding.getChildAt(0)).addChild(fire);
                  }
               }
            }
         }
         else
         {
            this.addChild(fire);
         }
         timer.start();
         this.isIncinerating = true;
      }
      
      private function onIncinerateEnd(param1:IsoUnit, param2:MovieClip, param3:Boolean) : void
      {
         if(param3)
         {
            if(this.ghostBuilding is MovieClip)
            {
               if(MovieClip(this.ghostBuilding).numChildren > 0)
               {
                  if(this.ghostBuilding.getChildAt(0) is MovieClip)
                  {
                     if(MovieClip(this.ghostBuilding.getChildAt(0)).contains(param2))
                     {
                        MovieClip(this.ghostBuilding.getChildAt(0)).removeChild(param2);
                     }
                  }
               }
            }
         }
         else
         {
            param1.removeChild(param2);
         }
         param1.isIncinerating = false;
         this.sigFinishedIncinerate.dispatch(this);
      }
      
      private function doIncinerate(param1:IsoUnit, param2:IsoFightingElement, param3:Number) : void
      {
         param1.recibirAtaque(param3,param2);
      }
      
      public function resurrectable(param1:IsoElement = null) : void
      {
         if(this.bDead)
         {
            if(this.mcShadow != null && !(this.mcShadow is EfectoUpgradeMC))
            {
               this.removeChild(this.mcShadow);
               this.mcShadow = null;
            }
            if(this.mcShadow == null)
            {
               this.mcShadow = new ResurrectableMC();
               this.addChildAt(this.mcShadow,0);
               this.mcShadow.y = -Config.EI_TILE_HEIGHT_PIXELS / 2;
            }
         }
      }
      
      public function resurrect(param1:IsoElement = null) : void
      {
         if(this.bDead)
         {
            this.tTimerDisappear.stop();
            this.tTimerDisappear.reset();
            new MagicParticle(param1 as IsoFightingElement,this.buildingReference.tx,this.buildingReference.ty,MagicParticle.MAGIC_TYPE_LIGHTNING,0,0);
            this.iHealth = this.maxLife / 2;
            this.updateVida();
            this.bDead = false;
            if(this.mcShadow != null)
            {
               this.removeChild(this.mcShadow);
               this.mcShadow = null;
            }
         }
      }
      
      public function poison(param1:IsoFightingElement, param2:Number, param3:int, param4:int, param5:Array = null) : void
      {
         var defaultColor:Array;
         var color:Array;
         var timer:Timer = null;
         var poison:MovieClip = null;
         var self:IsoUnit = null;
         var attacker:IsoFightingElement = param1;
         var damagePerTick:Number = param2;
         var ticks:int = param3;
         var infects:int = param4;
         var colorArray:Array = param5;
         if(this.isPoisoned || !this.canBePoisoned)
         {
            return;
         }
         timer = new Timer(3000,ticks);
         poison = this.PoisonUnitMC.newInstance() as MovieClip;
         poison.name = "poison";
         self = this;
         timer.addEventListener(TimerEvent.TIMER,function(param1:TimerEvent):void
         {
            doPoison(self,attacker,damagePerTick,infects,timer);
         });
         timer.addEventListener(TimerEvent.TIMER_COMPLETE,function(param1:TimerEvent):void
         {
            onPoisonEnd(self,poison);
         });
         addEventListener(EVT_DEAD,function(param1:Event):void
         {
            timer.stop();
            onPoisonEnd(self,poison);
         });
         this.addChild(poison);
         timer.start();
         defaultColor = new Array(new ColorMatrixFilter([1,0,0,0,204,0,1,0,0,51,0,0,1,0,255,0,0,0,1,0]));
         color = colorArray != null ? colorArray : defaultColor;
         this.filters = color;
         this.isPoisoned = true;
      }
      
      public function doDirectionalAttack(param1:int, param2:int = 4, param3:int = -1) : void
      {
         var _loc9_:String = null;
         var _loc11_:int = 0;
         var _loc12_:int = 0;
         var _loc13_:int = 0;
         var _loc14_:int = 0;
         var _loc17_:Point = null;
         var _loc18_:int = 0;
         var _loc19_:int = 0;
         var _loc20_:Array = null;
         var _loc21_:IsoUnit = null;
         var _loc4_:int = this.buildingReference.tx;
         var _loc5_:int = this.buildingReference.ty;
         var _loc6_:int = this.currentDirection;
         var _loc7_:int = int(this.bmd.currentFrame);
         var _loc8_:Vector.<Point> = new Vector.<Point>();
         _loc8_.push(new Point(_loc4_,_loc5_));
         switch(_loc6_)
         {
            case 1:
               _loc9_ = "up";
               break;
            case 2:
               _loc9_ = "up";
               break;
            case 3:
               _loc9_ = "right";
               break;
            case 4:
               _loc9_ = "right";
               break;
            case 5:
               _loc9_ = "right";
               break;
            case 8:
               _loc9_ = "down";
               break;
            case 7:
               _loc9_ = "down";
               break;
            case 6:
               _loc9_ = "left";
         }
         var _loc10_:int = 1;
         switch(_loc9_)
         {
            case "up":
               while(_loc10_ <= param1)
               {
                  _loc11_ = _loc4_;
                  _loc12_ = _loc5_ - _loc10_;
                  _loc8_.push(new Point(_loc11_,_loc12_));
                  _loc10_++;
               }
               break;
            case "right":
               while(_loc10_ <= param1)
               {
                  _loc11_ = _loc4_ + _loc10_;
                  _loc12_ = _loc5_;
                  _loc8_.push(new Point(_loc11_,_loc12_));
                  _loc10_++;
               }
               break;
            case "down":
               while(_loc10_ <= param1)
               {
                  _loc11_ = _loc4_;
                  _loc12_ = _loc5_ + 1;
                  _loc8_.push(new Point(_loc11_,_loc12_));
                  _loc10_++;
               }
               break;
            case "left":
               while(_loc10_ <= param1)
               {
                  _loc11_ = _loc4_ - _loc10_;
                  _loc12_ = _loc5_;
                  _loc8_.push(new Point(_loc11_,_loc12_));
                  _loc10_++;
               }
         }
         var _loc15_:int = 0;
         var _loc16_:Boolean = false;
         for each(_loc17_ in _loc8_)
         {
            if(_loc16_)
            {
               break;
            }
            _loc18_ = _loc17_.x;
            _loc19_ = _loc17_.y;
            _loc20_ = Base.Iso.getNearestUnits(_loc18_,_loc19_,param2,10,true,null,this.PlayerID == Constants.PLAYER_ENEMY);
            for each(_loc21_ in _loc20_)
            {
               if(!_loc21_.bDead)
               {
                  this.sigOnDirectionalHit.dispatch(_loc21_);
                  _loc15_++;
                  if(param3 != -1 && _loc15_ > param3)
                  {
                     _loc16_ = true;
                     break;
                  }
               }
            }
         }
         this.sigOnDirectionalHit.removeAll();
      }
      
      private function onPoisonEnd(param1:IsoUnit, param2:MovieClip) : void
      {
         if(!param1.isPoisoned)
         {
            return;
         }
         if(param1.contains(param2))
         {
            param1.removeChild(param2);
         }
         param1.isPoisoned = false;
         this.filters = [];
      }
      
      private function doPoison(param1:IsoUnit, param2:IsoFightingElement, param3:Number, param4:int, param5:Timer) : void
      {
         var ticks:int = 0;
         var units:Array = null;
         var i:int = 0;
         var receiver:IsoUnit = param1;
         var attacker:IsoFightingElement = param2;
         var damage:Number = param3;
         var infects:int = param4;
         var tmr:Timer = param5;
         receiver.recibirAtaque(damage,attacker);
         if(infects > 0)
         {
            ticks = tmr.repeatCount - 1;
            units = Base.Iso.getNearestUnits(receiver.buildingReference.tx,receiver.buildingReference.ty,1,infects,false,function(param1:IsoFightingElement, param2:int):Boolean
            {
               return param1 != null && param1 is IsoUnit && !param1.bDead && IsoUnit(param1).eContainer == null;
            },attacker.PlayerID == Constants.PLAYER_ENEMY);
            i = units.length - 1;
            while(i >= 0)
            {
               IsoUnit(units[i]).poison(attacker,damage,ticks,infects);
               i--;
            }
         }
      }
      
      public function enlarge(param1:int) : void
      {
         var _loc2_:Object = null;
         if(this.isEnlarged)
         {
            return;
         }
         var _loc3_:Timer = new Timer(param1,1);
         _loc3_.addEventListener(TimerEvent.TIMER_COMPLETE,this.deEnlarge);
         _loc3_.start();
         addStatsModifier(SM_ENLARGE_ID,SM_ENLARGE);
         this.isEnlarged = true;
         Tweener.addTween(this,{
            "scaleY":2,
            "scaleX":2,
            "time":0.5,
            "transition":"linear"
         });
      }
      
      public function deEnlarge(param1:Event = null) : void
      {
         removeStatsModifierById(SM_ENLARGE_ID);
         this.isEnlarged = false;
         Tweener.addTween(this,{
            "scaleY":1,
            "scaleX":1,
            "time":0.5,
            "transition":"linear"
         });
      }
      
      public function convertAttitude(param1:int, param2:int = 0, param3:int = 0, param4:int = 0) : void
      {
         if(this.isAttitudeConverted || !this.canBeConverted)
         {
            return;
         }
         this.isAttitudeConverted = true;
         PlayerID = PlayerID == Constants.PLAYER_ENEMY ? int(Constants.PLAYER_SELF) : int(Constants.PLAYER_ENEMY);
         this.filters = new Array(new ColorMatrixFilter([1,0,0,0,param2,0,1,0,0,param3,0,0,1,0,param4,0,0,0,1,0]));
         var _loc5_:Timer = new Timer(param1,1);
         _loc5_.addEventListener(TimerEvent.TIMER_COMPLETE,this.endConvertAttitude);
         _loc5_.start();
      }
      
      public function endConvertAttitude(param1:Event) : void
      {
         PlayerID = PlayerID == Constants.PLAYER_ENEMY ? int(Constants.PLAYER_SELF) : int(Constants.PLAYER_ENEMY);
         this.filters = [];
         this.isAttitudeConverted = false;
      }
      
      public function changeUnitColor(param1:int, param2:Number, param3:Number = 1) : void
      {
         if(this.isColorConverted)
         {
            return;
         }
         this.isColorConverted = true;
         TweenMax.to(ghostBuilding,0.5,{"colorMatrixFilter":{
            "colorize":param2,
            "amount":param3
         }});
         var _loc4_:Timer = new Timer(param1,1);
         _loc4_.addEventListener(TimerEvent.TIMER_COMPLETE,this.endChangeUnitColor);
         _loc4_.start();
      }
      
      public function endChangeUnitColor(param1:Event) : void
      {
         TweenMax.to(ghostBuilding,0.5,{"colorMatrixFilter":{"amount":0}});
         this.isColorConverted = false;
      }
      
      public function petrify(param1:int) : void
      {
         this.isPetrified = true;
         this.Incapacitated = true;
         this.cancelMovement();
         this.iAnimation = Constants.ANIMATION_IDLE;
         this.animationLocked = true;
         this.updateAnimation();
         var _loc2_:Timer = new Timer(param1,1);
         _loc2_.addEventListener(TimerEvent.TIMER_COMPLETE,this.endPetrify);
         _loc2_.start();
      }
      
      private function endPetrify(param1:TimerEvent) : void
      {
         filters = [];
         this.Incapacitated = false;
         this.animationLocked = false;
         this.updateAnimation();
         this.isPetrified = false;
      }
      
      public function get iAnimation() : int
      {
         return this._iAnimation;
      }
      
      public function set iAnimation(param1:int) : void
      {
         if(!this.updateIAnimation)
         {
            return;
         }
         this._iAnimation = param1;
      }
      
      public function get aNodes() : Array
      {
         return this._aNodes;
      }
      
      public function set aNodes(param1:Array) : void
      {
         this._aNodes = param1;
         if(delegate != null && param1.length > 0)
         {
            delegate.namespace1::onStartMove(this);
         }
      }
      
      public function get animClip() : MovieClip
      {
         return MovieClip(MovieClip(this.ghostBuilding).getChildAt(0));
      }
      
      public function onEventKill(param1:Event = null) : void
      {
         kill(null);
      }
      
      private function transformUnit(param1:TimerEvent) : void
      {
         if(this.bDead)
         {
            this.clearTransformData();
            return;
         }
         ++this._unitTransformSecondCounter;
         if(this._unitTransformSecondCounter >= this._unitTransformationMaxInterval)
         {
            TweenMax.to(this,0.5,{
               "alpha":0,
               "onComplete":this.finishTransform
            });
         }
         else
         {
            new MagicParticle(this,this.buildingReference.tx,this.buildingReference.ty,MagicParticle.MAGIC_TYPE_STARS,0,0);
            if(this._unitTransformSecondCounter >= this._unitTransformationMaxInterval - 3)
            {
               Tweener.addTween(this,{
                  "alpha":0.2,
                  "time":0.5,
                  "transition":"linear"
               });
               Tweener.addTween(this,{
                  "alpha":1,
                  "time":0.5,
                  "delay":0.5,
                  "transition":"linear"
               });
            }
         }
      }
      
      public function onMinionDeath(param1:Event) : void
      {
         var _loc2_:IsoUnit = param1.target as IsoUnit;
         _loc2_.removeEventListener(IsoFightingElement.EVT_DEAD,this.onMinionDeath);
         --this.minionsAlive;
      }
      
      private function finishTransform() : void
      {
         var _loc7_:IsoUnit = null;
         var _loc1_:int = int(this._unitTransformationData.id);
         var _loc2_:int = this.buildingReference.ty * Config.EI_MAP_WIDTH + this.buildingReference.tx;
         var _loc3_:uint = uint(this._unitTransformationData.iCurrentLimit);
         var _loc4_:StaticData = StaticDataLibrary.api.getItem(_loc1_);
         var _loc5_:IsoUnit = IsoUnit(Base.Main.addElement(_loc2_,_loc4_,false,false,this.PlayerID,false,false,false));
         _loc5_.iHealth = this.iHealth;
         _loc5_.maxLife = this.maxLife;
         _loc5_.minionsAlive = this.minionsAlive;
         if(_loc5_.delegate is LimitDelegate)
         {
            LimitDelegate(_loc5_.delegate).iCurrentLimit = _loc3_;
         }
         if(_loc5_ is IsoSpecialUnit && this is IsoSpecialUnit)
         {
            IsoSpecialUnit(_loc5_).minionsList = IsoSpecialUnit(this).minionsList;
            for each(_loc7_ in IsoSpecialUnit(_loc5_).minionsList)
            {
               _loc7_.removeEventListener(IsoFightingElement.EVT_DEAD,this.onMinionDeath);
               _loc7_.addEventListener(IsoFightingElement.EVT_DEAD,_loc5_.onMinionDeath);
            }
         }
         IsoSpecialUnit(_loc5_).transformBack();
         var _loc6_:IsoSpecialUnit = this as IsoSpecialUnit;
         if(_loc6_ != null)
         {
            _loc6_.clearAllSpecialAttacks();
         }
         Base.Main.removeElementByBuildRef(this.buildingReference);
         this.clearTransformData();
      }
      
      protected function clearTransformData() : void
      {
         this._unitTransformationData = null;
         this.unitTransformationTimer.stop();
         this.unitTransformationTimer.removeEventListener(TimerEvent.TIMER,this.transformUnit);
         this.unitTransformationTimer = null;
         this._unitTransformSecondCounter = 0;
         this._unitTransformationMaxInterval = 0;
      }
      
      public function addDizzyStars(param1:Number = 6, param2:String = "yellow") : void
      {
         var _loc3_:MovieClip = null;
         this.isDizzy = true;
         switch(param2)
         {
            case DIZZY_STARS_YELLOW:
               _loc3_ = new DizzyStarsEffectMC();
               break;
            case DIZZY_STARS_WHITE:
               _loc3_ = new DizzyStarsEffectWhiteMC();
               break;
            default:
               _loc3_ = new DizzyStarsEffectMC();
         }
         this.bmd.addChild(_loc3_);
         var _loc4_:Number = _loc3_.width / _loc3_.height;
         _loc3_.y = -(this.bmd.height / 2);
         _loc3_.width = this.bmd.width * 0.75;
         _loc3_.height = _loc3_.width * _loc4_;
         _loc3_.scaleX = _loc3_.scaleY = 0.65;
         this.Incapacitated = true;
         this.iAnimation = Constants.ANIMATION_IDLE;
         this.updateAnimation();
         setTimeout(this.removeDizzyStars,param1 * 1000,_loc3_);
      }
      
      public function removeDizzyStars(param1:MovieClip) : void
      {
         if(Boolean(this.bmd) && Boolean(this.bmd.contains(param1)))
         {
            this.bmd.removeChild(param1);
         }
         this.Incapacitated = false;
         this.isDizzy = false;
      }
      
      public function addConfuseSymbol(param1:Number = 5) : void
      {
         this.isConfused = true;
         var _loc2_:ConfusedSymbolMC = new ConfusedSymbolMC();
         this.bmd.addChild(_loc2_);
         var _loc3_:Number = _loc2_.width / _loc2_.height;
         _loc2_.y = -(this.bmd.height / 2);
         _loc2_.width = this.bmd.width * 0.75;
         _loc2_.height = _loc2_.width * _loc3_;
         _loc2_.scaleX = _loc2_.scaleY = 0.65;
         _loc2_.alpha = 0;
         TweenLite.to(_loc2_,0.75,{"alpha":1});
         setTimeout(this.removeConfussion,param1 * 1000,_loc2_);
      }
      
      public function removeConfussion(param1:MovieClip) : void
      {
         if(Boolean(this.bmd) && Boolean(this.bmd.contains(param1)))
         {
            TweenLite.to(param1,0.6,{
               "alpha":0,
               "onComplete":this.do_removeConfussion,
               "onCompleteParams":[param1]
            });
         }
         this.Incapacitated = false;
         this.isConfused = false;
      }
      
      private function do_removeConfussion(param1:MovieClip) : void
      {
         if(Boolean(this.bmd) && Boolean(this.bmd.contains(param1)))
         {
            this.bmd.removeChild(param1);
         }
      }
      
      public function getTileFromDirection(param1:int) : Point
      {
         var _loc2_:Number = this.buildingReference.tx;
         var _loc3_:Number = this.buildingReference.ty;
         var _loc4_:Array = [{
            "x":-0.5,
            "y":-0.5
         },{
            "x":0,
            "y":-1
         },{
            "x":0.5,
            "y":-0.5
         },{
            "x":1,
            "y":0
         },{
            "x":0.5,
            "y":0.5
         },{
            "x":-1,
            "y":0
         },{
            "x":-0.5,
            "y":0.5
         },{
            "x":0,
            "y":1
         }];
         var _loc5_:Object = _loc4_[this.currentDirection - 1];
         var _loc6_:Number = Number(_loc5_.x);
         var _loc7_:Number = Number(_loc5_.y);
         var _loc8_:int = 0;
         while(_loc8_ <= param1)
         {
            _loc2_ += _loc6_;
            _loc3_ += _loc7_;
            _loc8_++;
         }
         return new Point(_loc2_,_loc3_);
      }
      
      public function attractUnit(param1:IsoUnit) : void
      {
         this.TargetElement = param1;
         this.bAttracted = true;
      }
      
      public function removeAttraction() : void
      {
         if(this.bDead || this.buildingReference == null)
         {
            return;
         }
         this.bAttracted = false;
         this.acquireNewTarget(buildingReference.tx,buildingReference.ty,this.iAttackRange);
      }
   }
}

namespace namespace1 = "_-6g";
