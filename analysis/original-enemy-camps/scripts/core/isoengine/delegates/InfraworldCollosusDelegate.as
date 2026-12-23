package core.isoengine.delegates
{
   import battle.projectiles.AbstractProjectile;
   import com.greensock.TweenLite;
   import com.greensock.easing.Sine;
   import core.Base;
   import core.Config;
   import core.Constants;
   import core.isoengine.IsoFightingElement;
   import core.isoengine.IsoUnit;
   import core.statics.*;
   import flash.display.MovieClip;
   import flash.events.TimerEvent;
   import flash.geom.Point;
   import flash.utils.Timer;
   
   public class InfraworldCollosusDelegate extends LimitDelegate
   {
      
      private var _targets:Array;
      
      private var _projectileType:uint;
      
      private var _attackTimer:Timer;
      
      private var _holeUnitsPerTick:uint;
      
      private var _target:IsoFightingElement;
      
      private var _beam:AbstractProjectile;
      
      public function InfraworldCollosusDelegate()
      {
         super();
         initSmashAttack(Constants.ANIMATION_ATTACKING_SPECIAL3,33,2,6,4);
      }
      
      private function _shootChestRays() : void
      {
         var _loc1_:IsoFightingElement = null;
         while(true)
         {
            _loc1_ = this._targets[0];
            if(Boolean(_loc1_) && _loc1_.bDead)
            {
               this._targets.shift();
            }
            if(!this._targets.length)
            {
               if(!this.canDoChestRaysAttack())
               {
                  break;
               }
            }
            if(!(!_loc1_ && Boolean(this._targets.length)))
            {
               if(_loc1_ != this._target)
               {
                  this._target = _loc1_;
                  onDealedDamage(__self.uiAttack);
                  IsoUnit(__self).shootProjectil(null,"proyectilePoint",IsoUnit(__self).TargetElement,Constants.PROJECTILE_DUAL_BEAM_PURPLE,true,0.55);
               }
               else
               {
                  _loc1_.recibirAtaque(__self.uiAttack * 1.5,__self);
               }
               return;
            }
         }
         this._attackTimer.reset();
         this._endAttackTimerHandler();
      }
      
      private function _endAttackTimerHandler(param1:TimerEvent = null) : void
      {
         removeCheckToDoAction();
         unsetForcedAnimation();
         IsoUnit(__self).Incapacitated = false;
      }
      
      private function _poisonTargets() : void
      {
         var _loc2_:IsoUnit = null;
         var _loc1_:Number = __self.uiAttack * 0.75;
         for each(_loc2_ in this._targets)
         {
            onDealedDamage(_loc1_);
            _loc2_.freeze(__self,Math.round(15 + Math.random() * 5),3,1000,[]);
            _loc2_.Incapacitated = false;
            _loc2_.recibirAtaque(_loc1_,__self);
         }
      }
      
      private function _soulsAttackHandler() : void
      {
         var _loc1_:Object = Base.Iso.encontrarTileProximaLibre(__self.buildingReference.tx + 2,__self.buildingReference.ty + 2);
         var _loc2_:StaticData = StaticDataLibrary.api.getItem(Constants.ID_UNIT_INFRAWORLD_SOUL_WHIRLWIND);
         var _loc3_:IsoUnit = IsoUnit(Base.Main.addElement(_loc1_.ty * Config.EI_MAP_WIDTH + _loc1_.tx,_loc2_,false,false,__self.PlayerID,true));
         _loc3_.summoned = true;
         _loc3_.canDie = false;
         onDealedDamage(__self.uiAttack * 3);
      }
      
      private function _startEatingUnits() : void
      {
         if(this._attackTimer)
         {
            this._attackTimer.reset();
         }
         this._holeUnitsPerTick = Math.ceil(this._targets.length / 10);
         this._attackTimer = new Timer(70,10);
         this._attackTimer.addEventListener(TimerEvent.TIMER,this._eatUnitsTimerHandler);
         this._attackTimer.start();
      }
      
      private function _eatUnitsTimerHandler(param1:TimerEvent) : void
      {
         var _loc2_:IsoUnit = null;
         var _loc3_:MovieClip = IsoUnit(__self).getCurrentStateMovieClip()["holePoint"];
         var _loc4_:Point = new Point(_loc3_.x,_loc3_.y);
         _loc4_ = _loc3_.parent.localToGlobal(_loc4_);
         _loc4_ = __self.parent.globalToLocal(_loc4_);
         var _loc5_:uint = 0;
         while(_loc5_ < this._holeUnitsPerTick)
         {
            _loc2_ = this._targets.shift();
            if(Boolean(_loc2_) && !_loc2_.bDead)
            {
               _loc2_.Incapacitated = true;
               TweenLite.to(_loc2_,1,{
                  "x":_loc4_.x,
                  "y":_loc4_.y,
                  "rotation":Math.random() * 360,
                  "scaleX":0,
                  "scaleY":0,
                  "ease":Sine.easeIn,
                  "onComplete":this._killEatenUnit,
                  "onCompleteParams":[_loc2_]
               });
            }
            _loc5_++;
         }
         if(!this._targets.length)
         {
            this._attackTimer.stop();
         }
      }
      
      private function _killEatenUnit(param1:IsoUnit) : void
      {
         param1.kill(__self,true);
      }
      
      private function _deadlyHoleSearchFunction(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1 is IsoUnit && param1.PlayerID == param2 && param1.uiAttack > 0 && param1.iHealth <= 500 && !param1.bDead && IsoUnit(param1).eContainer == null)
         {
            return true;
         }
         return false;
      }
      
      public function onChestRaysAttack() : void
      {
         setForcedAnimation(Constants.ANIMATION_ATTACKING_SPECIAL1,true);
         checkForFrameToDoAction([10],this._shootChestRays,true);
         if(this._attackTimer)
         {
            this._attackTimer.reset();
         }
         this._attackTimer = new Timer(4000,1);
         this._attackTimer.addEventListener(TimerEvent.TIMER_COMPLETE,this._endAttackTimerHandler);
         this._attackTimer.start();
      }
      
      public function canDoChestRaysAttack() : Boolean
      {
         this._targets = Base.Iso.getNearestUnits(__self.buildingReference.tx,__self.buildingReference.ty,__self.iAttackRange,20,false,null,__self.PlayerID == Constants.PLAYER_ENEMY);
         return this._targets.length > 0;
      }
      
      public function canDoJumpAttack() : Boolean
      {
         this._targets = Base.Iso.getNearestUnits(__self.buildingReference.tx,__self.buildingReference.ty,__self.iAttackRange,20,false,null,__self.PlayerID == Constants.PLAYER_ENEMY);
         return this._targets.length > 0;
      }
      
      public function onPoisonAttack() : void
      {
         setForcedAnimation(Constants.ANIMATION_ATTACKING_SPECIAL2,true);
         checkForFrameToDoAction([21],this._poisonTargets);
         checkForFinalFrameToStopForcedAnimation(true,this._endAttackTimerHandler);
         IsoUnit(__self).Incapacitated = true;
      }
      
      public function canDoPoisonAttack() : Boolean
      {
         this._targets = Base.Iso.getNearestUnits(__self.buildingReference.tx,__self.buildingReference.ty,__self.iAttackRange,20,false,null,__self.PlayerID == Constants.PLAYER_ENEMY);
         return this._targets.length > 0;
      }
      
      public function onSoulsAttack() : void
      {
         setForcedAnimation(Constants.ANIMATION_ATTACKING_SPECIAL4,true);
         checkForFrameToDoAction([50],this._soulsAttackHandler);
         checkForFinalFrameToStopForcedAnimation(true,this._endAttackTimerHandler);
         IsoUnit(__self).Incapacitated = true;
      }
      
      public function canDoSoulsAttack() : Boolean
      {
         return true;
      }
      
      public function onSpawnMinionAttack() : void
      {
      }
      
      public function canDoSpawnMinionAttack() : Boolean
      {
         return false;
      }
      
      public function onDeadlyHoleAttack() : void
      {
         setForcedAnimation(Constants.ANIMATION_ATTACKING_SPECIAL5,true);
         checkForFrameToDoAction([22],this._startEatingUnits);
         checkForFinalFrameToStopForcedAnimation(true,this._endAttackTimerHandler);
         IsoUnit(__self).Incapacitated = true;
      }
      
      public function canDoDeadlyHoleAttack() : Boolean
      {
         this._targets = Base.Iso.getNearestUnits(__self.buildingReference.tx,__self.buildingReference.ty,7,20,false,this._deadlyHoleSearchFunction,__self.PlayerID == Constants.PLAYER_ENEMY);
         return canDoLimit() && this._targets.length > 0;
      }
      
      override public function get iProjectileType() : int
      {
         return Constants.PROJECTILE_BOLA_MORADA;
      }
      
      override public function get projectileDelay() : uint
      {
         return 2;
      }
   }
}

