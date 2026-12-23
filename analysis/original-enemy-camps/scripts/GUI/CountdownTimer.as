package GUI
{
   import core.*;
   import core.isoengine.*;
   import core.statics.*;
   import flash.display.*;
   import flash.events.*;
   import flash.filters.*;
   import flash.text.*;
   import flash.utils.*;
   import utils.TextFieldUtil;
   
   public class CountdownTimer extends Sprite
   {
      
      public var tfText:TextField;
      
      private var text1Format:TextFormat;
      
      private var timer:Timer;
      
      private var _currentBuilding:IsoElement;
      
      private var defaultTextBox:TextField;
      
      private var _textBox:TextField;
      
      private var _currentCount:int = 0;
      
      public var minTime:Number = 0;
      
      public var texte:String;
      
      public var texteReady:String;
      
      public var enabled:Boolean;
      
      public function CountdownTimer(param1:MovieClip, param2:GuiManager, param3:String, param4:String, param5:int)
      {
         super();
         this.timer = new Timer(1000,1);
         mouseEnabled = false;
         mouseChildren = false;
         this.enabled = false;
         this.texte = param3;
         this.texteReady = param4;
         this.createScreen();
         this.init();
      }
      
      public function setTimer(param1:TimerEvent = null) : void
      {
         this.timer.stop();
         removeEventListener(TimerEvent.TIMER,this.tick);
         removeEventListener(TimerEvent.TIMER_COMPLETE,this.setTimer);
         if(this.checkForActives())
         {
            this._currentCount = 0;
            this._currentBuilding = null;
            this.displayTime();
            return;
         }
         var _loc2_:* = 0;
         var _loc3_:* = 0;
         while(_loc3_ < Base.Main.buildingArray.length)
         {
            if(Base.Main.buildingArray[_loc3_].mc.activation > this.minTime && Base.Main.buildingArray[_loc3_].mc.collected_at < Base.Main.buildingArray[_loc3_].mc.activation)
            {
               if(_loc2_ == 0 || Base.Main.buildingArray[_loc3_].mc.activation - Base.Main.buildingArray[_loc3_].mc.collected_at < _loc2_)
               {
                  _loc2_ = Base.Main.buildingArray[_loc3_].mc.activation - Base.Main.buildingArray[_loc3_].mc.collected_at;
                  this._currentBuilding = Base.Main.buildingArray[_loc3_].mc;
               }
            }
            _loc3_++;
         }
         if(_loc2_)
         {
            this._currentCount = _loc2_;
            this.timer = new Timer(1000,_loc2_);
            this.timer.start();
            this.timer.addEventListener(TimerEvent.TIMER,this.tick);
            this.timer.addEventListener(TimerEvent.TIMER_COMPLETE,this.setTimer);
            this.enabled = true;
         }
         else
         {
            this._currentCount = 0;
            this._currentBuilding = null;
            this.enabled = false;
         }
         this.displayTime();
      }
      
      public function setTimerOgres(param1:TimerEvent = null) : int
      {
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:Date = null;
         this.timer.stop();
         removeEventListener(TimerEvent.TIMER,this.tick);
         removeEventListener(TimerEvent.TIMER_COMPLETE,this.setTimer);
         var _loc5_:int = Base.Main.lastServerTimestamp + Math.ceil(getTimer() / 1000);
         var _loc6_:int = Base.Main.timestampLastTreasure;
         _loc2_ = _loc5_ - _loc6_;
         _loc3_ = Math.max(Config.TIMER_OGRES_VILLAGE - _loc2_,0);
         this._currentCount = _loc3_;
         this.timer = new Timer(1000,this._currentCount);
         this.timer.start();
         this.timer.addEventListener(TimerEvent.TIMER,this.tick);
         this.timer.addEventListener(TimerEvent.TIMER_COMPLETE,this.onCompleteOgres);
         this.enabled = true;
         this.displayTime();
         return _loc3_;
      }
      
      public function onCompleteOgres(param1:TimerEvent = null) : void
      {
         if(Base.Main.gameMode == Constants.GAME_MODE_NORMAL)
         {
            MapInitializer.spawnInit();
         }
         this.enabled = false;
      }
      
      private function createScreen() : void
      {
         var _loc1_:* = null;
         this.text1Format = new TextFormat();
         this.text1Format.align = "right";
         this.text1Format.font = TextFieldUtil.getEmbeddedFontName("Arial Rounded MT Bold");
         this.text1Format.size = 20;
         this.text1Format.color = 0;
         _loc1_ = new TextFormat();
         _loc1_.align = "right";
         _loc1_.font = TextFieldUtil.getEmbeddedFontName("Arial Rounded MT Bold");
         _loc1_.size = 14;
         _loc1_.color = 0;
         this.tfText = new TextField();
         this.tfText.defaultTextFormat = _loc1_;
         this.tfText.selectable = false;
         this.tfText.height = 25;
         this.tfText.x = 0;
         this.tfText.y = 0;
         this.tfText.embedFonts = true;
         this.tfText.antiAliasType = "advanced";
         TextFieldUtil.setHTML(this.tfText,this.texte);
         this.tfText.name = "tfText";
         this.tfText.autoSize = TextFieldAutoSize.RIGHT;
         this.tfText.mouseEnabled = false;
         addChild(this.tfText);
         this._textBox = new TextField();
         this._textBox.defaultTextFormat = this.text1Format;
         this._textBox.selectable = false;
         this._textBox.height = 25;
         this._textBox.x = 0;
         this._textBox.y = 14;
         this._textBox.mouseEnabled = false;
         this._textBox.embedFonts = true;
         this._textBox.antiAliasType = "advanced";
         TextFieldUtil.setHTML(this._textBox,"00:00:00");
         this._textBox.autoSize = TextFieldAutoSize.RIGHT;
         _loc1_.size = 20;
         this.defaultTextBox = new TextField();
         this.defaultTextBox.defaultTextFormat = _loc1_;
         this.defaultTextBox.selectable = false;
         this.defaultTextBox.height = 25;
         this.defaultTextBox.x = 0;
         this.defaultTextBox.y = 12;
         this.defaultTextBox.embedFonts = true;
         this.defaultTextBox.antiAliasType = "advanced";
         TextFieldUtil.setHTML(this.defaultTextBox,this.texteReady);
         this.defaultTextBox.mouseEnabled = false;
         this.defaultTextBox.autoSize = TextFieldAutoSize.RIGHT;
         _loc1_.color = 16777215;
         addChild(this._textBox);
         addChild(this.defaultTextBox);
         this._textBox.mouseEnabled = false;
         this.defaultTextBox.mouseEnabled = false;
         this.filters = new Array(new GlowFilter(16777215,1,2,2,50,3));
      }
      
      public function setText(param1:String) : void
      {
         if(this._textBox != null)
         {
            TextFieldUtil.setHTML(this._textBox,param1);
         }
      }
      
      public function setTextOgres(param1:int, param2:String = null) : void
      {
         var _loc3_:String = null;
         if(param2 == null)
         {
            _loc3_ = param1 == 1 ? Language.getLiteral(Language.CONTADOR_ENEMIGOS_VIVOS_SINGULAR) : Language.getLiteral(Language.CONTADOR_ENEMIGOS_VIVOS_PLURAL,[param1]);
         }
         else
         {
            _loc3_ = param2;
         }
         if(this.defaultTextBox != null)
         {
            TextFieldUtil.setHTML(this.defaultTextBox,_loc3_);
         }
      }
      
      public function setTextAssault(param1:int, param2:String = null) : void
      {
         var _loc3_:String = null;
         var _loc4_:String = null;
         var _loc5_:uint = 0;
         if(Base.Main.bModeQuest)
         {
            _loc3_ = "gem";
         }
         else
         {
            _loc3_ = "target";
         }
         if(param2 == null)
         {
            if(param1 == 1)
            {
               if(Base.Main.bModeQuest)
               {
                  if(Base.Main.bModeSpy)
                  {
                     _loc5_ = Language.CONTADOR_GEMAS_SINGULAR_ESPIA;
                  }
                  else
                  {
                     _loc5_ = Language.CONTADOR_GEMAS_SINGULAR;
                  }
               }
               else if(Base.Main.bModeSpy)
               {
                  _loc5_ = Language.CONTADOR_OBJETIVOS_SINGULAR_ESPIA;
               }
               else
               {
                  _loc5_ = Language.CONTADOR_OBJETIVOS_SINGULAR;
               }
            }
            else if(Base.Main.bModeQuest)
            {
               if(Base.Main.bModeSpy)
               {
                  _loc5_ = Language.CONTADOR_GEMAS_PLURAL_ESPIA;
               }
               else
               {
                  _loc5_ = Language.CONTADOR_GEMAS_PLURAL;
               }
            }
            else if(Base.Main.bModeSpy)
            {
               _loc5_ = Language.CONTADOR_OBJETIVOS_PLURAL_ESPIA;
            }
            else
            {
               _loc5_ = Language.CONTADOR_OBJETIVOS_PLURAL;
            }
            _loc4_ = Language.getLiteral(_loc5_,[param1]);
         }
         else
         {
            _loc4_ = param2;
         }
         if(this.defaultTextBox != null)
         {
            TextFieldUtil.setHTML(this.defaultTextBox,_loc4_);
         }
      }
      
      public function destroy() : void
      {
         this.timer.stop();
         this.timer.removeEventListener(TimerEvent.TIMER,this.tick);
         this.timer.removeEventListener(TimerEvent.TIMER_COMPLETE,this.setTimer);
         if(parent)
         {
            parent.removeChild(this);
         }
         this.enabled = false;
      }
      
      private function checkForActives() : Boolean
      {
         var _loc1_:* = null;
         var _loc2_:* = 0;
         var _loc3_:* = Base.Main.buildingArray;
         for each(_loc1_ in _loc3_)
         {
            if(_loc1_.mc.activation > this.minTime && _loc1_.mc.collected_at >= _loc1_.mc.activation)
            {
               return true;
            }
         }
         return false;
      }
      
      public function get currentBuilding() : IsoElement
      {
         return this._currentBuilding;
      }
      
      private function init() : void
      {
         this.setTimer();
      }
      
      public function setTimerSingle(param1:*) : void
      {
         if(this._currentCount == 0 && param1.activation > this.minTime || param1.activation > this.minTime && param1.activation < this._currentCount)
         {
            this._currentCount = param1.activation;
            this._currentBuilding = param1;
            this.timer.stop();
            removeEventListener(TimerEvent.TIMER,this.tick);
            removeEventListener(TimerEvent.TIMER_COMPLETE,this.setTimer);
            if(this.checkForActives())
            {
               this._currentCount = 0;
               this._currentBuilding = null;
               this.displayTime();
               return;
            }
            this.timer = new Timer(1000,this._currentCount);
            this.timer.start();
            this.timer.addEventListener(TimerEvent.TIMER,this.tick);
            this.timer.addEventListener(TimerEvent.TIMER_COMPLETE,this.setTimer);
            this.displayTime();
            this.enabled = true;
         }
      }
      
      public function setTimerBasic(param1:int) : void
      {
         this._currentCount = param1;
         this.timer.stop();
         removeEventListener(TimerEvent.TIMER,this.tick);
         removeEventListener(TimerEvent.TIMER_COMPLETE,this.setTimer);
         this.timer = new Timer(1000,this._currentCount);
         this.timer.addEventListener(TimerEvent.TIMER,this.tick);
         this.timer.addEventListener(TimerEvent.TIMER_COMPLETE,this.onTimerAttacks);
         this.timer.start();
         this.enabled = true;
         this.displayTime();
      }
      
      public function stop() : void
      {
         this.timer.stop();
         removeEventListener(TimerEvent.TIMER,this.tick);
         removeEventListener(TimerEvent.TIMER_COMPLETE,this.setTimer);
         this.enabled = false;
      }
      
      private function onTimerAttacks(param1:TimerEvent) : void
      {
         this.timer.stop();
         removeEventListener(TimerEvent.TIMER,this.tick);
         removeEventListener(TimerEvent.TIMER_COMPLETE,this.setTimer);
         Base.Main.numAttacks = Base.Iso.getNumAttacks();
         Base.Gui.expolorationWorld.refreshNumAttacks();
         this.enabled = false;
      }
      
      private function tick(param1:TimerEvent) : void
      {
         var _loc2_:* = undefined;
         _loc2_ = this;
         var _loc3_:* = _loc2_._currentCount - 1;
         _loc2_._currentCount = _loc3_;
         this.displayTime();
      }
      
      private function displayTime() : void
      {
         var _loc1_:* = 0;
         var _loc2_:* = null;
         var _loc3_:* = 0;
         var _loc4_:* = null;
         var _loc5_:* = 0;
         var _loc6_:* = null;
         if(Base.Main.tutorialMode || Base.Main.gameMode != Constants.GAME_MODE_NORMAL)
         {
            visible = false;
            return;
         }
         if(this._currentCount < 1)
         {
            this._textBox.visible = false;
            this.defaultTextBox.visible = true;
         }
         else
         {
            this._textBox.visible = true;
            this.defaultTextBox.visible = false;
            _loc1_ = Math.floor(this._currentCount / 3600);
            _loc2_ = String(_loc1_);
            if(_loc1_ < 10)
            {
               _loc2_ = "0" + String(_loc1_);
            }
            _loc3_ = Math.floor(this._currentCount % 3600 / 60);
            _loc4_ = String(_loc3_);
            if(_loc3_ < 10)
            {
               _loc4_ = "0" + String(_loc3_);
            }
            _loc5_ = this._currentCount % 60;
            _loc6_ = String(_loc5_);
            if(_loc5_ < 10)
            {
               _loc6_ = "0" + String(_loc5_);
            }
            TextFieldUtil.setHTML(this._textBox,_loc2_ + ":" + _loc4_ + ":" + _loc6_);
         }
      }
   }
}

