package quest
{
   import battle.*;
   import battle.collectiveai.CollectiveIA;
   import com.socialpoint.debug.*;
   import core.*;
   import core.isoengine.*;
   import core.isoengine.events.ExtraEvent;
   import core.statics.*;
   import flash.utils.getTimer;
   
   public class QuestsInMap
   {
      
      public static const PRINCESS_VILLAGE:int = 0;
      
      public static const GOKU_ARCHERS:int = 1;
      
      public static const KIDNAPPED_UNITS:int = 2;
      
      public static const TREASURE_VILLAGE:int = 3;
      
      public static const PRISONERS_VILLAGE:int = 4;
      
      public static const REBEL_TROLL:int = 5;
      
      public static const PRINCE_ARTHUR:int = 6;
      
      public static const C_QUEST_1:int = 7;
      
      public static const KASPAR_2:int = 8;
      
      public static const C_QUEST_3:int = 9;
      
      public static const KASPAR_4:int = 10;
      
      public static const C_QUEST_5:int = 11;
      
      public static const KASPAR_6:int = 12;
      
      public static const C_QUEST_7:int = 13;
      
      public static const C_QUEST_FIREWORKS:int = 14;
      
      public static const C_QUEST_GOLDEN_GOLEM:int = 15;
      
      public static const C_QUEST_VIKING_BEER:int = 16;
      
      public static const C_QUEST_BLACK_YETI:int = 17;
      
      public static const C_QUEST_AZTEC_ALTAR:int = 18;
      
      public static const C_QUEST_GIANT_VYPER:int = 19;
      
      public static const C_QUEST_ELFOS_ARBOL:int = 20;
      
      public static const C_QUEST_THE_MUMMY:int = 21;
      
      public static const C_QUEST_AZTEC_DRILLER:int = 22;
      
      public static const C_QUEST_CHINOS_DRAGON:int = 23;
      
      public static const C_QUEST_NEPTUNO_CLEOPATRA:int = 24;
      
      public static const C_QUEST_ELFOS_ENT:int = 25;
      
      public static const C_QUEST_TESORO_ATLANTE:int = 26;
      
      public static const C_QUEST_BALROG:int = 27;
      
      public static const C_QUEST_DEMON_PORTALS:int = 28;
      
      public static const C_QUEST_MAGOSCORRUPTOS:int = 29;
      
      public static var HAS_DISPATCHED_QUEST_END:Boolean = false;
      
      public function QuestsInMap()
      {
         super();
      }
      
      public static function getCurrentQuestInMap() : int
      {
         if(Boolean(Base.Gui.countdownTimerOgres != null) && Boolean(Base.Gui.countdownTimerOgres.enabled) || Base.Main.gameMode != Constants.GAME_MODE_NORMAL)
         {
            return -1;
         }
         return Base.Main.currentQuestId;
      }
      
      public static function spawnTreasureVillage() : void
      {
         var _loc6_:int = 0;
         var _loc7_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:Boolean = false;
         var _loc11_:IsoElement = null;
         var _loc12_:int = 0;
         var _loc13_:int = 0;
         var _loc14_:int = 0;
         var _loc15_:int = 0;
         var _loc16_:int = 0;
         var _loc17_:int = 0;
         var _loc18_:int = 0;
         var _loc19_:int = 0;
         var _loc20_:int = 0;
         var _loc21_:Array = null;
         var _loc22_:int = 0;
         var _loc23_:StaticData = null;
         var _loc24_:Object = null;
         var _loc1_:int = 14;
         var _loc2_:int = 14;
         var _loc3_:int = Math.max(Math.ceil(Base.Player.iLevel / 3),2);
         var _loc4_:int = 4;
         var _loc5_:int = Math.max(Math.ceil(Base.Player.iLevel / 4) + 4,4);
         var _loc8_:int = 50;
         var _loc25_:int = Math.floor(Math.random() * Config.EI_MAP_WIDTH);
         var _loc26_:int = Math.floor(Math.random() * 4);
         switch(_loc26_)
         {
            case 0:
               _loc6_ = 10;
               _loc7_ = _loc25_;
               break;
            case 1:
               _loc6_ = Config.EI_MAP_WIDTH - 10;
               _loc7_ = _loc25_;
               break;
            case 2:
               _loc6_ = _loc25_;
               _loc7_ = 10;
               break;
            case 3:
               _loc6_ = _loc25_;
               _loc7_ = Config.EI_MAP_HEIGHT - 10;
         }
         if(_loc6_ - _loc1_ / 2 < 1)
         {
            _loc6_ = _loc6_ + _loc1_ / 2 + 1;
         }
         if(_loc7_ - _loc2_ / 2 < 1)
         {
            _loc7_ = _loc7_ + _loc2_ / 2 + 1;
         }
         if(_loc6_ + _loc1_ / 2 > Config.EI_MAP_WIDTH - 2)
         {
            _loc6_ = _loc6_ - _loc1_ / 2 - 1;
         }
         if(_loc7_ + _loc2_ / 2 > Config.EI_MAP_HEIGHT - 2)
         {
            _loc7_ = _loc7_ - _loc2_ / 2 - 1;
         }
         _loc17_ = Math.floor(_loc6_ - _loc1_ / 2);
         _loc18_ = Math.floor(_loc7_ - _loc2_ / 2);
         _loc19_ = Math.floor(_loc6_ + _loc1_ / 2);
         _loc20_ = Math.floor(_loc7_ + _loc2_ / 2);
         _loc23_ = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_TROLL_WALL_2);
         _loc12_ = _loc17_;
         while(_loc12_ <= _loc19_)
         {
            _loc15_ = _loc18_ * Config.EI_MAP_WIDTH + _loc12_;
            _loc11_ = Base.Main.addElement(_loc15_,_loc23_,true,false,Constants.PLAYER_ENEMY);
            MapInitializer.buyElementNoResources(_loc11_);
            _loc15_ = _loc20_ * Config.EI_MAP_WIDTH + _loc12_;
            _loc11_ = Base.Main.addElement(_loc15_,_loc23_,true,false,Constants.PLAYER_ENEMY);
            MapInitializer.buyElementNoResources(_loc11_);
            _loc12_++;
         }
         _loc13_ = _loc18_ + 1;
         while(_loc13_ <= _loc20_ - 1)
         {
            _loc15_ = _loc13_ * Config.EI_MAP_WIDTH + _loc17_;
            _loc11_ = Base.Main.addElement(_loc15_,_loc23_,true,false,Constants.PLAYER_ENEMY);
            MapInitializer.buyElementNoResources(_loc11_);
            if(_loc13_ >= _loc18_ + 4 && _loc13_ <= _loc18_ + 6)
            {
               if(_loc13_ == _loc18_ + 6)
               {
               }
            }
            else
            {
               _loc15_ = _loc13_ * Config.EI_MAP_WIDTH + _loc19_;
               _loc11_ = Base.Main.addElement(_loc15_,_loc23_,true,false,Constants.PLAYER_ENEMY);
               MapInitializer.buyElementNoResources(_loc11_);
            }
            _loc13_++;
         }
         _loc23_ = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_TREASURE_CHEST);
         _loc9_ = 0;
         _loc11_ = null;
         while(_loc11_ == null && _loc9_ < _loc8_)
         {
            _loc12_ = Math.random() * (_loc1_ - 4) + _loc17_ + 1;
            _loc13_ = Math.random() * (_loc2_ - 4) + _loc18_ + 1;
            _loc24_ = Base.Iso.encontrarTileProximaLibreRandom(_loc12_,_loc13_);
            _loc15_ = _loc24_.ty * Config.EI_MAP_WIDTH + _loc24_.tx;
            _loc11_ = Base.Main.addElement(_loc15_,_loc23_,true,false,Constants.PLAYER_NEUTRAL);
            if(_loc11_ != null)
            {
               Base.Iso.eTreasureChest = IsoBuilding(_loc11_);
               MapInitializer.buyElementNoResources(_loc11_);
            }
            _loc9_++;
         }
         _loc23_ = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_TROLL_HUT);
         _loc14_ = 0;
         while(_loc14_ < _loc4_)
         {
            _loc12_ = Math.random() * (_loc1_ - 4) + _loc17_ + 1;
            _loc13_ = Math.random() * (_loc2_ - 4) + _loc18_ + 1;
            _loc24_ = Base.Iso.encontrarTileProximaLibreRandom(_loc12_,_loc13_);
            _loc15_ = _loc24_.ty * Config.EI_MAP_WIDTH + _loc24_.tx;
            _loc11_ = Base.Main.addElement(_loc15_,_loc23_,true,false,Constants.PLAYER_ENEMY);
            MapInitializer.buyElementNoResources(_loc11_);
            _loc14_++;
         }
         _loc21_ = MapInitializer.getIds(Constants.SUBCATFUNC_BUILDING_TOWER,MapInitializer.getCurrentEnemyFaction());
         _loc22_ = Math.floor(Math.random() * _loc21_.length);
         var _loc27_:int = int(Constants.ID_BUILDING_TROLL_TOWER_1);
         _loc23_ = StaticDataLibrary.api.getItem(_loc27_);
         _loc14_ = 0;
         while(_loc14_ < _loc3_)
         {
            _loc12_ = Math.random() * (_loc1_ - 4) + _loc17_ + 1;
            _loc13_ = Math.random() * (_loc2_ - 4) + _loc18_ + 1;
            _loc24_ = Base.Iso.encontrarTileProximaLibreRandom(_loc12_,_loc13_);
            _loc15_ = _loc24_.ty * Config.EI_MAP_WIDTH + _loc24_.tx;
            _loc11_ = Base.Main.addElement(_loc15_,_loc23_,true,false,Constants.PLAYER_ENEMY);
            MapInitializer.buyElementNoResources(_loc11_);
            _loc14_++;
         }
         _loc21_ = MapInitializer.getEnemyIds();
         _loc14_ = 0;
         while(_loc14_ < _loc5_)
         {
            _loc22_ = Math.floor(Math.random() * _loc21_.length);
            _loc23_ = StaticDataLibrary.api.getItem(_loc21_[_loc22_]);
            _loc12_ = Math.random() * (_loc1_ - 2) + _loc17_;
            _loc13_ = Math.random() * (_loc2_ - 2) + _loc18_;
            _loc24_ = Base.Iso.encontrarTileProximaLibreRandom(_loc12_,_loc13_);
            _loc15_ = _loc24_.ty * Config.EI_MAP_WIDTH + _loc24_.tx;
            _loc11_ = Base.Main.addElement(_loc15_,_loc23_,true,false,Constants.PLAYER_ENEMY);
            if(_loc11_ != null)
            {
               MapInitializer.buyElementNoResources(_loc11_);
               IsoUnit(_loc11_).iaIA.iCondition = IA.CONDITION_DEFENSIVE;
            }
            _loc14_++;
         }
      }
      
      public static function spawnPrincessVillage() : void
      {
         var _loc3_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         var _loc8_:int = 0;
         var _loc9_:Boolean = false;
         var _loc10_:IsoElement = null;
         var _loc11_:int = 0;
         var _loc12_:int = 0;
         var _loc13_:int = 0;
         var _loc14_:int = 0;
         var _loc15_:int = 0;
         var _loc16_:int = 0;
         var _loc17_:int = 0;
         var _loc18_:int = 0;
         var _loc19_:int = 0;
         var _loc20_:Array = null;
         var _loc21_:int = 0;
         var _loc22_:StaticData = null;
         var _loc23_:StaticData = null;
         var _loc24_:Object = null;
         var _loc25_:CollectiveIA = null;
         var _loc1_:int = 14;
         var _loc2_:int = 14;
         var _loc4_:int = 2;
         var _loc7_:int = 50;
         if(Base.Player.iLevel == 1)
         {
            _loc3_ = 3;
         }
         else
         {
            _loc3_ = Math.max(Math.ceil(Base.Player.iLevel / 4) + 1,8);
         }
         var _loc26_:int = Math.floor(Math.random() * Config.EI_MAP_WIDTH);
         var _loc27_:int = Math.floor(Math.random() * 4);
         switch(_loc27_)
         {
            case 0:
               _loc5_ = 10;
               _loc6_ = _loc26_;
               break;
            case 1:
               _loc5_ = Config.EI_MAP_WIDTH - 10;
               _loc6_ = _loc26_;
               break;
            case 2:
               _loc5_ = _loc26_;
               _loc6_ = 10;
               break;
            case 3:
               _loc5_ = _loc26_;
               _loc6_ = Config.EI_MAP_HEIGHT - 10;
         }
         if(_loc5_ - _loc1_ / 2 < 1)
         {
            _loc5_ = _loc5_ + _loc1_ / 2 + 1;
         }
         if(_loc6_ - _loc2_ / 2 < 1)
         {
            _loc6_ = _loc6_ + _loc2_ / 2 + 1;
         }
         if(_loc5_ + _loc1_ / 2 > Config.EI_MAP_WIDTH - 2)
         {
            _loc5_ = _loc5_ - _loc1_ / 2 - 1;
         }
         if(_loc6_ + _loc2_ / 2 > Config.EI_MAP_HEIGHT - 2)
         {
            _loc6_ = _loc6_ - _loc2_ / 2 - 1;
         }
         _loc16_ = Math.floor(_loc5_ - _loc1_ / 2);
         _loc17_ = Math.floor(_loc6_ - _loc2_ / 2);
         _loc18_ = Math.floor(_loc5_ + _loc1_ / 2);
         _loc19_ = Math.floor(_loc6_ + _loc2_ / 2);
         _loc20_ = MapInitializer.getIds(Constants.SUBCATFUNC_BUILDING_TOWER,MapInitializer.getCurrentEnemyFaction());
         _loc21_ = Math.floor(Math.random() * _loc20_.length);
         var _loc28_:int = int(Constants.ID_BUILDING_TROLL_TOWER_1);
         _loc22_ = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_TROLL_WALL_2);
         var _loc29_:StaticData = StaticDataLibrary.api.getItem(_loc28_);
         _loc11_ = _loc16_;
         while(_loc11_ <= _loc18_)
         {
            _loc14_ = _loc17_ * Config.EI_MAP_WIDTH + _loc11_;
            _loc10_ = Base.Main.addElement(_loc14_,_loc22_,true,false,Constants.PLAYER_ENEMY);
            MapInitializer.buyElementNoResources(_loc10_);
            _loc14_ = _loc19_ * Config.EI_MAP_WIDTH + _loc11_;
            if(_loc11_ == (_loc16_ + _loc18_) / 2)
            {
               _loc10_ = Base.Main.addElement(_loc14_,_loc29_,true,false,Constants.PLAYER_ENEMY);
               MapInitializer.buyElementNoResources(_loc10_);
            }
            _loc11_++;
         }
         _loc12_ = _loc17_ + 1;
         while(_loc12_ <= _loc19_ - 1)
         {
            _loc14_ = _loc12_ * Config.EI_MAP_WIDTH + _loc16_;
            _loc10_ = Base.Main.addElement(_loc14_,_loc22_,true,false,Constants.PLAYER_ENEMY);
            MapInitializer.buyElementNoResources(_loc10_);
            _loc14_ = _loc12_ * Config.EI_MAP_WIDTH + _loc18_;
            _loc10_ = Base.Main.addElement(_loc14_,_loc22_,true,false,Constants.PLAYER_ENEMY);
            MapInitializer.buyElementNoResources(_loc10_);
            _loc12_++;
         }
         _loc22_ = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_PRISONER_PRINCESS);
         _loc10_ = null;
         _loc8_ = 0;
         while(_loc10_ == null && _loc8_ < _loc7_)
         {
            _loc11_ = Math.random() * (_loc1_ - 4) + _loc16_ + 1;
            _loc12_ = Math.random() * (_loc2_ - 4) + _loc17_ + 1;
            _loc24_ = Base.Iso.encontrarTileProximaLibreRandom(_loc11_,_loc12_);
            _loc14_ = _loc24_.ty * Config.EI_MAP_WIDTH + _loc24_.tx;
            _loc10_ = Base.Main.addElement(_loc14_,_loc22_,true,false,Constants.PLAYER_NEUTRAL);
            if(_loc10_ != null)
            {
               Base.Iso.eTreasureChest = IsoBuilding(_loc10_);
               MapInitializer.buyElementNoResources(_loc10_);
            }
            _loc8_++;
         }
         _loc22_ = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_TROLL_CAVE);
         _loc13_ = 0;
         while(_loc13_ < _loc4_)
         {
            _loc11_ = Math.random() * (_loc1_ - 4) + _loc16_ + 1;
            _loc12_ = Math.random() * (_loc2_ - 4) + _loc17_ + 1;
            _loc24_ = Base.Iso.encontrarTileProximaLibreRandom(_loc11_,_loc12_);
            _loc14_ = _loc24_.ty * Config.EI_MAP_WIDTH + _loc24_.tx;
            _loc10_ = Base.Main.addElement(_loc14_,_loc22_,true,false,Constants.PLAYER_ENEMY);
            if(_loc10_ != null)
            {
               MapInitializer.buyElementNoResources(_loc10_);
            }
            _loc13_++;
         }
         _loc20_ = MapInitializer.getEnemyIds();
         _loc13_ = 0;
         while(_loc13_ < _loc3_)
         {
            _loc21_ = Math.floor(Math.random() * _loc20_.length);
            _loc22_ = StaticDataLibrary.api.getItem(_loc20_[_loc21_]);
            _loc11_ = Math.random() * (_loc1_ - 2) + _loc16_;
            _loc12_ = Math.random() * (_loc2_ - 2) + _loc17_;
            _loc24_ = Base.Iso.encontrarTileProximaLibreRandom(_loc11_,_loc12_);
            _loc14_ = _loc24_.ty * Config.EI_MAP_WIDTH + _loc24_.tx;
            _loc10_ = Base.Main.addElement(_loc14_,_loc22_,true,false,Constants.PLAYER_ENEMY);
            if(_loc10_ != null)
            {
               MapInitializer.buyElementNoResources(_loc10_);
               IsoUnit(_loc10_).iaIA.iCondition = IA.CONDITION_DEFENSIVE;
            }
            _loc13_++;
         }
      }
      
      public static function spawnPrisonersVillage() : void
      {
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         var _loc8_:int = 0;
         var _loc9_:Boolean = false;
         var _loc10_:IsoElement = null;
         var _loc11_:int = 0;
         var _loc12_:int = 0;
         var _loc13_:int = 0;
         var _loc14_:int = 0;
         var _loc15_:int = 0;
         var _loc16_:int = 0;
         var _loc17_:int = 0;
         var _loc18_:int = 0;
         var _loc19_:int = 0;
         var _loc20_:Array = null;
         var _loc21_:int = 0;
         var _loc22_:StaticData = null;
         var _loc23_:StaticData = null;
         var _loc24_:Object = null;
         var _loc1_:int = 14;
         var _loc2_:int = 14;
         var _loc3_:int = Math.max(Math.ceil(Base.Player.iLevel / 4) + 4,4);
         var _loc4_:int = 2;
         var _loc7_:int = 50;
         var _loc25_:int = Math.floor(Math.random() * Config.EI_MAP_WIDTH);
         var _loc26_:int = Math.floor(Math.random() * 4);
         switch(_loc26_)
         {
            case 0:
               _loc5_ = 10;
               _loc6_ = _loc25_;
               break;
            case 1:
               _loc5_ = Config.EI_MAP_WIDTH - 10;
               _loc6_ = _loc25_;
               break;
            case 2:
               _loc5_ = _loc25_;
               _loc6_ = 10;
               break;
            case 3:
               _loc5_ = _loc25_;
               _loc6_ = Config.EI_MAP_HEIGHT - 10;
         }
         if(_loc5_ - _loc1_ / 2 < 1)
         {
            _loc5_ = _loc5_ + _loc1_ / 2 + 1;
         }
         if(_loc6_ - _loc2_ / 2 < 1)
         {
            _loc6_ = _loc6_ + _loc2_ / 2 + 1;
         }
         if(_loc5_ + _loc1_ / 2 > Config.EI_MAP_WIDTH - 2)
         {
            _loc5_ = _loc5_ - _loc1_ / 2 - 1;
         }
         if(_loc6_ + _loc2_ / 2 > Config.EI_MAP_HEIGHT - 2)
         {
            _loc6_ = _loc6_ - _loc2_ / 2 - 1;
         }
         _loc16_ = Math.floor(_loc5_ - _loc1_ / 2);
         _loc17_ = Math.floor(_loc6_ - _loc2_ / 2);
         _loc18_ = Math.floor(_loc5_ + _loc1_ / 2);
         _loc19_ = Math.floor(_loc6_ + _loc2_ / 2);
         _loc20_ = MapInitializer.getIds(Constants.SUBCATFUNC_BUILDING_TOWER,MapInitializer.getCurrentEnemyFaction());
         _loc21_ = Math.floor(Math.random() * _loc20_.length);
         var _loc27_:int = int(Constants.ID_BUILDING_TROLL_TOWER_1);
         _loc22_ = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_TROLL_WALL_2);
         var _loc28_:StaticData = StaticDataLibrary.api.getItem(_loc27_);
         _loc11_ = _loc16_;
         while(_loc11_ <= _loc18_)
         {
            _loc14_ = _loc17_ * Config.EI_MAP_WIDTH + _loc11_;
            _loc10_ = Base.Main.addElement(_loc14_,_loc22_,true,false,Constants.PLAYER_ENEMY);
            MapInitializer.buyElementNoResources(_loc10_);
            _loc14_ = _loc19_ * Config.EI_MAP_WIDTH + _loc11_;
            if(_loc11_ == (_loc16_ + _loc18_) / 2)
            {
               _loc10_ = Base.Main.addElement(_loc14_,_loc28_,true,false,Constants.PLAYER_ENEMY);
               MapInitializer.buyElementNoResources(_loc10_);
            }
            _loc11_++;
         }
         _loc12_ = _loc17_ + 1;
         while(_loc12_ <= _loc19_ - 1)
         {
            _loc14_ = _loc12_ * Config.EI_MAP_WIDTH + _loc16_;
            _loc10_ = Base.Main.addElement(_loc14_,_loc22_,true,false,Constants.PLAYER_ENEMY);
            MapInitializer.buyElementNoResources(_loc10_);
            _loc14_ = _loc12_ * Config.EI_MAP_WIDTH + _loc18_;
            _loc10_ = Base.Main.addElement(_loc14_,_loc22_,true,false,Constants.PLAYER_ENEMY);
            MapInitializer.buyElementNoResources(_loc10_);
            _loc12_++;
         }
         _loc22_ = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_PRISONER_VILLAGERS);
         _loc10_ = null;
         _loc8_ = 0;
         while(_loc10_ == null && _loc8_ < _loc7_)
         {
            _loc11_ = Math.random() * (_loc1_ - 4) + _loc16_ + 1;
            _loc12_ = Math.random() * (_loc2_ - 4) + _loc17_ + 1;
            _loc24_ = Base.Iso.encontrarTileProximaLibreRandom(_loc11_,_loc12_);
            _loc14_ = _loc24_.ty * Config.EI_MAP_WIDTH + _loc24_.tx;
            _loc10_ = Base.Main.addElement(_loc14_,_loc22_,true,false,Constants.PLAYER_NEUTRAL);
            if(_loc10_ != null)
            {
               Base.Iso.eTreasureChest = IsoBuilding(_loc10_);
               MapInitializer.buyElementNoResources(_loc10_);
            }
            _loc8_++;
         }
         _loc22_ = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_TROLL_HUT);
         _loc13_ = 0;
         while(_loc13_ < _loc4_)
         {
            _loc11_ = Math.random() * (_loc1_ - 4) + _loc16_ + 1;
            _loc12_ = Math.random() * (_loc2_ - 4) + _loc17_ + 1;
            _loc24_ = Base.Iso.encontrarTileProximaLibreRandom(_loc11_,_loc12_);
            _loc14_ = _loc24_.ty * Config.EI_MAP_WIDTH + _loc24_.tx;
            _loc10_ = Base.Main.addElement(_loc14_,_loc22_,true,false,Constants.PLAYER_ENEMY);
            if(_loc10_ != null)
            {
               MapInitializer.buyElementNoResources(_loc10_);
            }
            _loc13_++;
         }
         _loc22_ = StaticDataLibrary.api.getItem(_loc27_);
         var _loc29_:Array = [_loc16_ + 1,_loc16_ + 1,_loc16_ + _loc1_ - 1,_loc16_ + _loc1_ - 1,_loc16_ + 2,_loc16_ + 1,_loc16_ + _loc1_ - 1,_loc16_ + _loc1_ - 2];
         var _loc30_:Array = [_loc17_ + 1,_loc17_ + _loc2_ - 1,_loc17_ + 1,_loc17_ + _loc2_ - 1,_loc17_ + 1,_loc17_ + _loc2_ - 2,_loc17_ + 2,_loc17_ + _loc2_ - 1];
         _loc21_ = 0;
         while(_loc21_ < _loc29_.length)
         {
            _loc11_ = int(_loc29_[_loc21_]);
            _loc12_ = int(_loc30_[_loc21_]);
            _loc24_ = Base.Iso.encontrarTileProximaLibreRandom(_loc11_,_loc12_);
            _loc14_ = _loc24_.ty * Config.EI_MAP_WIDTH + _loc24_.tx;
            _loc10_ = Base.Main.addElement(_loc14_,_loc22_,true,false,Constants.PLAYER_ENEMY);
            if(_loc10_ != null)
            {
               MapInitializer.buyElementNoResources(_loc10_);
            }
            _loc21_++;
         }
         _loc20_ = MapInitializer.getEnemyIds();
         _loc13_ = 0;
         while(_loc13_ < _loc3_)
         {
            _loc21_ = Math.floor(Math.random() * _loc20_.length);
            _loc22_ = StaticDataLibrary.api.getItem(_loc20_[_loc21_]);
            _loc11_ = Math.random() * (_loc1_ - 2) + _loc16_;
            _loc12_ = Math.random() * (_loc2_ - 2) + _loc17_;
            _loc24_ = Base.Iso.encontrarTileProximaLibreRandom(_loc11_,_loc12_);
            _loc14_ = _loc24_.ty * Config.EI_MAP_WIDTH + _loc24_.tx;
            _loc10_ = Base.Main.addElement(_loc14_,_loc22_,true,false,Constants.PLAYER_ENEMY);
            if(_loc10_ != null)
            {
               MapInitializer.buyElementNoResources(_loc10_);
               IsoUnit(_loc10_).iaIA.iCondition = IA.CONDITION_DEFENSIVE;
            }
            _loc13_++;
         }
      }
      
      public static function spawnQuestGokuArchers() : void
      {
         var _loc1_:Array = [{
            "yx":1915,
            "id":114
         },{
            "yx":1904,
            "id":114
         },{
            "yx":1815,
            "id":35
         },{
            "yx":1814,
            "id":35
         },{
            "yx":1811,
            "id":35
         },{
            "yx":1810,
            "id":35
         },{
            "yx":1809,
            "id":35
         },{
            "yx":1808,
            "id":35
         },{
            "yx":1805,
            "id":35
         },{
            "yx":1804,
            "id":35
         },{
            "yx":1715,
            "id":29
         },{
            "yx":1714,
            "id":35
         },{
            "yx":1713,
            "id":35
         },{
            "yx":1712,
            "id":35
         },{
            "yx":1711,
            "id":35
         },{
            "yx":1708,
            "id":35
         },{
            "yx":1707,
            "id":35
         },{
            "yx":1706,
            "id":35
         },{
            "yx":1705,
            "id":35
         },{
            "yx":1704,
            "id":29
         },{
            "yx":1611,
            "id":34
         },{
            "yx":1609,
            "id":526
         },{
            "yx":1608,
            "id":34
         },{
            "yx":1519,
            "id":114
         },{
            "yx":1518,
            "id":35
         },{
            "yx":1517,
            "id":29
         },{
            "yx":1502,
            "id":29
         },{
            "yx":1501,
            "id":35
         },{
            "yx":1500,
            "id":114
         },{
            "yx":1418,
            "id":35
         },{
            "yx":1417,
            "id":35
         },{
            "yx":1402,
            "id":35
         },{
            "yx":1401,
            "id":35
         },{
            "yx":1317,
            "id":35
         },{
            "yx":1306,
            "id":114
         },{
            "yx":1302,
            "id":35
         },{
            "yx":1217,
            "id":35
         },{
            "yx":1202,
            "id":35
         },{
            "yx":1117,
            "id":35
         },{
            "yx":1116,
            "id":35
         },{
            "yx":1115,
            "id":34
         },{
            "yx":1111,
            "id":119
         },{
            "yx":1109,
            "id":525
         },{
            "yx":1107,
            "id":119
         },{
            "yx":1103,
            "id":34
         },{
            "yx":1102,
            "id":35
         },{
            "yx":1101,
            "id":35
         },{
            "yx":1016,
            "id":35
         },{
            "yx":1010,
            "id":84
         },{
            "yx":1003,
            "id":525
         },{
            "yx":1001,
            "id":35
         },{
            "yx":916,
            "id":35
         },{
            "yx":915,
            "id":525
         },{
            "yx":911,
            "id":525
         },{
            "yx":907,
            "id":525
         },{
            "yx":901,
            "id":35
         },{
            "yx":817,
            "id":35
         },{
            "yx":816,
            "id":35
         },{
            "yx":815,
            "id":34
         },{
            "yx":803,
            "id":34
         },{
            "yx":802,
            "id":35
         },{
            "yx":801,
            "id":35
         },{
            "yx":717,
            "id":35
         },{
            "yx":711,
            "id":119
         },{
            "yx":709,
            "id":525
         },{
            "yx":707,
            "id":119
         },{
            "yx":702,
            "id":35
         },{
            "yx":617,
            "id":35
         },{
            "yx":602,
            "id":35
         },{
            "yx":518,
            "id":35
         },{
            "yx":517,
            "id":35
         },{
            "yx":512,
            "id":114
         },{
            "yx":502,
            "id":35
         },{
            "yx":501,
            "id":35
         },{
            "yx":419,
            "id":114
         },{
            "yx":418,
            "id":35
         },{
            "yx":417,
            "id":29
         },{
            "yx":402,
            "id":29
         },{
            "yx":401,
            "id":35
         },{
            "yx":400,
            "id":114
         },{
            "yx":311,
            "id":34
         },{
            "yx":309,
            "id":526
         },{
            "yx":308,
            "id":34
         },{
            "yx":215,
            "id":29
         },{
            "yx":214,
            "id":35
         },{
            "yx":213,
            "id":35
         },{
            "yx":212,
            "id":35
         },{
            "yx":211,
            "id":35
         },{
            "yx":208,
            "id":35
         },{
            "yx":207,
            "id":35
         },{
            "yx":206,
            "id":35
         },{
            "yx":205,
            "id":35
         },{
            "yx":204,
            "id":29
         },{
            "yx":115,
            "id":35
         },{
            "yx":114,
            "id":35
         },{
            "yx":111,
            "id":35
         },{
            "yx":110,
            "id":35
         },{
            "yx":109,
            "id":35
         },{
            "yx":108,
            "id":35
         },{
            "yx":105,
            "id":35
         },{
            "yx":104,
            "id":35
         },{
            "yx":15,
            "id":114
         },{
            "yx":4,
            "id":114
         }];
         MapInitializer.cleanBorderTiles();
         if(Base.Player.currentRace == Constants.FACTION_HUMAN)
         {
            spawnSavedQuest(_loc1_,Constants.ID_BUILDING_PRISONER_ARCHERS);
         }
         else
         {
            spawnSavedQuest(_loc1_,Constants.ID_BUILDING_TROLL_PRISONER_ARCHERS);
         }
      }
      
      public static function spawnQuestRebelTroll() : void
      {
         var _loc1_:Array = [{
            "yx":1711,
            "id":34
         },{
            "yx":1708,
            "id":34
         },{
            "yx":1612,
            "id":114
         },{
            "yx":1611,
            "id":34
         },{
            "yx":1608,
            "id":34
         },{
            "yx":1607,
            "id":114
         },{
            "yx":1515,
            "id":34
         },{
            "yx":1514,
            "id":34
         },{
            "yx":1513,
            "id":34
         },{
            "yx":1512,
            "id":34
         },{
            "yx":1511,
            "id":34
         },{
            "yx":1508,
            "id":34
         },{
            "yx":1507,
            "id":34
         },{
            "yx":1506,
            "id":34
         },{
            "yx":1505,
            "id":34
         },{
            "yx":1504,
            "id":34
         },{
            "yx":1415,
            "id":34
         },{
            "yx":1414,
            "id":29
         },{
            "yx":1411,
            "id":525
         },{
            "yx":1407,
            "id":2
         },{
            "yx":1405,
            "id":29
         },{
            "yx":1404,
            "id":34
         },{
            "yx":1315,
            "id":34
         },{
            "yx":1308,
            "id":525
         },{
            "yx":1304,
            "id":34
         },{
            "yx":1216,
            "id":114
         },{
            "yx":1215,
            "id":34
         },{
            "yx":1204,
            "id":34
         },{
            "yx":1203,
            "id":114
         },{
            "yx":1117,
            "id":34
         },{
            "yx":1116,
            "id":34
         },{
            "yx":1115,
            "id":34
         },{
            "yx":1114,
            "id":525
         },{
            "yx":1104,
            "id":34
         },{
            "yx":1103,
            "id":34
         },{
            "yx":1102,
            "id":34
         },{
            "yx":1009,
            "id":525
         },{
            "yx":1008,
            "id":525
         },{
            "yx":909,
            "id":83
         },{
            "yx":817,
            "id":34
         },{
            "yx":816,
            "id":34
         },{
            "yx":815,
            "id":34
         },{
            "yx":805,
            "id":525
         },{
            "yx":804,
            "id":34
         },{
            "yx":803,
            "id":34
         },{
            "yx":802,
            "id":34
         },{
            "yx":716,
            "id":114
         },{
            "yx":715,
            "id":34
         },{
            "yx":712,
            "id":525
         },{
            "yx":704,
            "id":34
         },{
            "yx":703,
            "id":114
         },{
            "yx":615,
            "id":34
         },{
            "yx":613,
            "id":2
         },{
            "yx":604,
            "id":34
         },{
            "yx":515,
            "id":34
         },{
            "yx":514,
            "id":29
         },{
            "yx":507,
            "id":525
         },{
            "yx":505,
            "id":29
         },{
            "yx":504,
            "id":34
         },{
            "yx":415,
            "id":34
         },{
            "yx":414,
            "id":34
         },{
            "yx":413,
            "id":34
         },{
            "yx":412,
            "id":34
         },{
            "yx":411,
            "id":34
         },{
            "yx":410,
            "id":34
         },{
            "yx":407,
            "id":34
         },{
            "yx":406,
            "id":34
         },{
            "yx":405,
            "id":34
         },{
            "yx":404,
            "id":34
         },{
            "yx":311,
            "id":114
         },{
            "yx":310,
            "id":34
         },{
            "yx":307,
            "id":34
         },{
            "yx":306,
            "id":114
         },{
            "yx":210,
            "id":34
         },{
            "yx":207,
            "id":34
         }];
         MapInitializer.cleanBorderTiles();
         spawnSavedQuest(_loc1_,Constants.ID_BUILDING_PRISONER_REBEL_TROLL);
      }
      
      public static function spawnQuestKidnappedUnits() : void
      {
         var _loc1_:Array = [{
            "yx":1717,
            "id":34
         },{
            "yx":1716,
            "id":34
         },{
            "yx":1715,
            "id":34
         },{
            "yx":1714,
            "id":34
         },{
            "yx":1713,
            "id":34
         },{
            "yx":1712,
            "id":34
         },{
            "yx":1711,
            "id":34
         },{
            "yx":1710,
            "id":34
         },{
            "yx":1709,
            "id":34
         },{
            "yx":1708,
            "id":34
         },{
            "yx":1707,
            "id":34
         },{
            "yx":1704,
            "id":34
         },{
            "yx":1703,
            "id":34
         },{
            "yx":1702,
            "id":34
         },{
            "yx":1617,
            "id":34
         },{
            "yx":1616,
            "id":114
         },{
            "yx":1613,
            "id":114
         },{
            "yx":1610,
            "id":114
         },{
            "yx":1609,
            "id":34
         },{
            "yx":1608,
            "id":29
         },{
            "yx":1607,
            "id":34
         },{
            "yx":1604,
            "id":34
         },{
            "yx":1603,
            "id":29
         },{
            "yx":1602,
            "id":34
         },{
            "yx":1517,
            "id":34
         },{
            "yx":1515,
            "id":525
         },{
            "yx":1511,
            "id":525
         },{
            "yx":1509,
            "id":34
         },{
            "yx":1504,
            "id":68
         },{
            "yx":1502,
            "id":34
         },{
            "yx":1417,
            "id":34
         },{
            "yx":1414,
            "id":84
         },{
            "yx":1409,
            "id":34
         },{
            "yx":1402,
            "id":34
         },{
            "yx":1317,
            "id":34
         },{
            "yx":1316,
            "id":114
         },{
            "yx":1310,
            "id":114
         },{
            "yx":1309,
            "id":34
         },{
            "yx":1302,
            "id":34
         },{
            "yx":1217,
            "id":34
         },{
            "yx":1209,
            "id":34
         },{
            "yx":1208,
            "id":68
         },{
            "yx":1204,
            "id":525
         },{
            "yx":1202,
            "id":34
         },{
            "yx":1117,
            "id":34
         },{
            "yx":1115,
            "id":525
         },{
            "yx":1102,
            "id":34
         },{
            "yx":1017,
            "id":34
         },{
            "yx":1016,
            "id":114
         },{
            "yx":1013,
            "id":114
         },{
            "yx":1007,
            "id":525
         },{
            "yx":1004,
            "id":2
         },{
            "yx":1002,
            "id":34
         },{
            "yx":917,
            "id":34
         },{
            "yx":916,
            "id":34
         },{
            "yx":915,
            "id":34
         },{
            "yx":914,
            "id":34
         },{
            "yx":913,
            "id":34
         },{
            "yx":912,
            "id":34
         },{
            "yx":902,
            "id":34
         },{
            "yx":817,
            "id":34
         },{
            "yx":816,
            "id":29
         },{
            "yx":812,
            "id":68
         },{
            "yx":808,
            "id":29
         },{
            "yx":807,
            "id":68
         },{
            "yx":804,
            "id":2
         },{
            "yx":802,
            "id":34
         },{
            "yx":717,
            "id":34
         },{
            "yx":716,
            "id":34
         },{
            "yx":708,
            "id":68
         },{
            "yx":702,
            "id":34
         },{
            "yx":613,
            "id":525
         },{
            "yx":609,
            "id":525
         },{
            "yx":602,
            "id":34
         },{
            "yx":502,
            "id":34
         },{
            "yx":417,
            "id":34
         },{
            "yx":416,
            "id":34
         },{
            "yx":415,
            "id":68
         },{
            "yx":412,
            "id":2
         },{
            "yx":404,
            "id":525
         },{
            "yx":402,
            "id":34
         },{
            "yx":317,
            "id":34
         },{
            "yx":316,
            "id":29
         },{
            "yx":303,
            "id":29
         },{
            "yx":302,
            "id":34
         },{
            "yx":217,
            "id":34
         },{
            "yx":216,
            "id":34
         },{
            "yx":215,
            "id":34
         },{
            "yx":214,
            "id":34
         },{
            "yx":213,
            "id":34
         },{
            "yx":212,
            "id":34
         },{
            "yx":211,
            "id":34
         },{
            "yx":210,
            "id":34
         },{
            "yx":209,
            "id":34
         },{
            "yx":208,
            "id":34
         },{
            "yx":207,
            "id":34
         },{
            "yx":206,
            "id":34
         },{
            "yx":205,
            "id":34
         },{
            "yx":204,
            "id":34
         },{
            "yx":203,
            "id":34
         },{
            "yx":202,
            "id":34
         }];
         MapInitializer.cleanBorderTiles();
         if(Base.Player.currentRace == Constants.FACTION_HUMAN)
         {
            spawnSavedQuest(_loc1_,Constants.ID_BUILDING_PRISONER_KIDNAPPED_UNITS);
         }
         else
         {
            spawnSavedQuest(_loc1_,Constants.ID_BUILDING_TROLL_PRISONER_KIDNAPPED_UNITS);
         }
      }
      
      public static function spawnQuestPrinceArthur() : void
      {
         var _loc1_:Array = [{
            "yx":1714,
            "id":34
         },{
            "yx":1713,
            "id":34
         },{
            "yx":1712,
            "id":34
         },{
            "yx":1711,
            "id":34
         },{
            "yx":1710,
            "id":34
         },{
            "yx":1709,
            "id":34
         },{
            "yx":1708,
            "id":34
         },{
            "yx":1707,
            "id":34
         },{
            "yx":1706,
            "id":34
         },{
            "yx":1705,
            "id":34
         },{
            "yx":1613,
            "id":34
         },{
            "yx":1612,
            "id":29
         },{
            "yx":1607,
            "id":29
         },{
            "yx":1606,
            "id":34
         },{
            "yx":1605,
            "id":114
         },{
            "yx":1512,
            "id":34
         },{
            "yx":1511,
            "id":525
         },{
            "yx":1417,
            "id":34
         },{
            "yx":1411,
            "id":34
         },{
            "yx":1409,
            "id":525
         },{
            "yx":1407,
            "id":525
         },{
            "yx":1403,
            "id":114
         },{
            "yx":1402,
            "id":34
         },{
            "yx":1317,
            "id":34
         },{
            "yx":1316,
            "id":34
         },{
            "yx":1313,
            "id":114
         },{
            "yx":1303,
            "id":34
         },{
            "yx":1302,
            "id":34
         },{
            "yx":1217,
            "id":34
         },{
            "yx":1216,
            "id":29
         },{
            "yx":1215,
            "id":34
         },{
            "yx":1202,
            "id":34
         },{
            "yx":1117,
            "id":34
         },{
            "yx":1114,
            "id":34
         },{
            "yx":1106,
            "id":114
         },{
            "yx":1102,
            "id":34
         },{
            "yx":1017,
            "id":34
         },{
            "yx":1009,
            "id":525
         },{
            "yx":1008,
            "id":525
         },{
            "yx":1002,
            "id":34
         },{
            "yx":917,
            "id":34
         },{
            "yx":914,
            "id":525
         },{
            "yx":910,
            "id":525
         },{
            "yx":909,
            "id":83
         },{
            "yx":904,
            "id":525
         },{
            "yx":902,
            "id":34
         },{
            "yx":817,
            "id":34
         },{
            "yx":810,
            "id":525
         },{
            "yx":802,
            "id":34
         },{
            "yx":717,
            "id":34
         },{
            "yx":716,
            "id":29
         },{
            "yx":714,
            "id":525
         },{
            "yx":703,
            "id":29
         },{
            "yx":702,
            "id":34
         },{
            "yx":617,
            "id":34
         },{
            "yx":616,
            "id":34
         },{
            "yx":611,
            "id":114
         },{
            "yx":603,
            "id":34
         },{
            "yx":602,
            "id":34
         },{
            "yx":517,
            "id":34
         },{
            "yx":516,
            "id":114
         },{
            "yx":502,
            "id":34
         },{
            "yx":409,
            "id":525
         },{
            "yx":404,
            "id":114
         },{
            "yx":312,
            "id":114
         },{
            "yx":311,
            "id":34
         },{
            "yx":307,
            "id":29
         },{
            "yx":306,
            "id":34
         },{
            "yx":212,
            "id":34
         },{
            "yx":211,
            "id":34
         },{
            "yx":210,
            "id":34
         },{
            "yx":209,
            "id":34
         },{
            "yx":208,
            "id":34
         },{
            "yx":207,
            "id":34
         },{
            "yx":206,
            "id":34
         },{
            "yx":205,
            "id":34
         }];
         MapInitializer.cleanBorderTiles();
         spawnSavedQuest(_loc1_,Constants.ID_BUILDING_PRISONER_ARTHUR);
      }
      
      public static function spawnQuestDoubleWall() : void
      {
         var _loc1_:Array = [{
            "yx":1919,
            "id":34
         },{
            "yx":1918,
            "id":34
         },{
            "yx":1917,
            "id":34
         },{
            "yx":1916,
            "id":34
         },{
            "yx":1915,
            "id":34
         },{
            "yx":1914,
            "id":34
         },{
            "yx":1913,
            "id":34
         },{
            "yx":1912,
            "id":34
         },{
            "yx":1911,
            "id":34
         },{
            "yx":1910,
            "id":529
         },{
            "yx":1908,
            "id":529
         },{
            "yx":1907,
            "id":34
         },{
            "yx":1906,
            "id":34
         },{
            "yx":1905,
            "id":34
         },{
            "yx":1904,
            "id":34
         },{
            "yx":1903,
            "id":34
         },{
            "yx":1902,
            "id":34
         },{
            "yx":1901,
            "id":34
         },{
            "yx":1900,
            "id":34
         },{
            "yx":1819,
            "id":34
         },{
            "yx":1818,
            "id":529
         },{
            "yx":1817,
            "id":529
         },{
            "yx":1811,
            "id":30
         },{
            "yx":1810,
            "id":529
         },{
            "yx":1809,
            "id":531
         },{
            "yx":1807,
            "id":30
         },{
            "yx":1800,
            "id":34
         },{
            "yx":1719,
            "id":34
         },{
            "yx":1718,
            "id":529
         },{
            "yx":1717,
            "id":529
         },{
            "yx":1700,
            "id":34
         },{
            "yx":1619,
            "id":34
         },{
            "yx":1600,
            "id":34
         },{
            "yx":1519,
            "id":34
         },{
            "yx":1500,
            "id":34
         },{
            "yx":1419,
            "id":34
         },{
            "yx":1400,
            "id":34
         },{
            "yx":1319,
            "id":34
         },{
            "yx":1313,
            "id":34
         },{
            "yx":1312,
            "id":34
         },{
            "yx":1311,
            "id":34
         },{
            "yx":1310,
            "id":34
         },{
            "yx":1309,
            "id":34
         },{
            "yx":1308,
            "id":34
         },{
            "yx":1307,
            "id":34
         },{
            "yx":1306,
            "id":34
         },{
            "yx":1305,
            "id":34
         },{
            "yx":1300,
            "id":34
         },{
            "yx":1219,
            "id":34
         },{
            "yx":1213,
            "id":34
         },{
            "yx":1212,
            "id":529
         },{
            "yx":1206,
            "id":30
         },{
            "yx":1205,
            "id":34
         },{
            "yx":1200,
            "id":34
         },{
            "yx":1119,
            "id":34
         },{
            "yx":1115,
            "id":530
         },{
            "yx":1114,
            "id":30
         },{
            "yx":1113,
            "id":34
         },{
            "yx":1107,
            "id":529
         },{
            "yx":1105,
            "id":34
         },{
            "yx":1100,
            "id":34
         },{
            "yx":1019,
            "id":34
         },{
            "yx":1014,
            "id":526
         },{
            "yx":1013,
            "id":526
         },{
            "yx":1009,
            "id":82
         },{
            "yx":1005,
            "id":34
         },{
            "yx":1002,
            "id":527
         },{
            "yx":1000,
            "id":34
         },{
            "yx":919,
            "id":34
         },{
            "yx":915,
            "id":527
         },{
            "yx":914,
            "id":527
         },{
            "yx":913,
            "id":529
         },{
            "yx":905,
            "id":34
         },{
            "yx":902,
            "id":527
         },{
            "yx":900,
            "id":34
         },{
            "yx":819,
            "id":34
         },{
            "yx":814,
            "id":30
         },{
            "yx":813,
            "id":34
         },{
            "yx":807,
            "id":529
         },{
            "yx":805,
            "id":34
         },{
            "yx":800,
            "id":34
         },{
            "yx":719,
            "id":34
         },{
            "yx":713,
            "id":34
         },{
            "yx":711,
            "id":529
         },{
            "yx":706,
            "id":30
         },{
            "yx":705,
            "id":34
         },{
            "yx":700,
            "id":34
         },{
            "yx":619,
            "id":34
         },{
            "yx":614,
            "id":531
         },{
            "yx":613,
            "id":34
         },{
            "yx":612,
            "id":34
         },{
            "yx":611,
            "id":34
         },{
            "yx":610,
            "id":34
         },{
            "yx":609,
            "id":34
         },{
            "yx":608,
            "id":34
         },{
            "yx":607,
            "id":34
         },{
            "yx":606,
            "id":34
         },{
            "yx":605,
            "id":34
         },{
            "yx":600,
            "id":34
         },{
            "yx":519,
            "id":34
         },{
            "yx":500,
            "id":34
         },{
            "yx":419,
            "id":34
         },{
            "yx":400,
            "id":34
         },{
            "yx":319,
            "id":34
         },{
            "yx":300,
            "id":34
         },{
            "yx":219,
            "id":34
         },{
            "yx":200,
            "id":34
         },{
            "yx":119,
            "id":34
         },{
            "yx":118,
            "id":30
         },{
            "yx":110,
            "id":30
         },{
            "yx":109,
            "id":529
         },{
            "yx":107,
            "id":525
         },{
            "yx":106,
            "id":30
         },{
            "yx":101,
            "id":30
         },{
            "yx":100,
            "id":34
         },{
            "yx":19,
            "id":34
         },{
            "yx":18,
            "id":34
         },{
            "yx":17,
            "id":34
         },{
            "yx":16,
            "id":34
         },{
            "yx":15,
            "id":34
         },{
            "yx":14,
            "id":34
         },{
            "yx":13,
            "id":34
         },{
            "yx":12,
            "id":34
         },{
            "yx":11,
            "id":34
         },{
            "yx":10,
            "id":34
         },{
            "yx":9,
            "id":529
         },{
            "yx":7,
            "id":529
         },{
            "yx":6,
            "id":34
         },{
            "yx":5,
            "id":34
         },{
            "yx":4,
            "id":34
         },{
            "yx":3,
            "id":34
         },{
            "yx":2,
            "id":34
         },{
            "yx":1,
            "id":34
         },{
            "yx":0,
            "id":34
         }];
         MapInitializer.cleanBorderTiles();
         spawnSavedQuest(_loc1_,Constants.ID_BUILDING_TREASURE_CHEST);
      }
      
      public static function spawnQuestTrollCamp01() : void
      {
         var _loc1_:Array = [{
            "yx":1812,
            "id":529
         },{
            "yx":1811,
            "id":529
         },{
            "yx":1810,
            "id":529
         },{
            "yx":1713,
            "id":113
         },{
            "yx":1710,
            "id":113
         },{
            "yx":1617,
            "id":34
         },{
            "yx":1616,
            "id":34
         },{
            "yx":1615,
            "id":34
         },{
            "yx":1614,
            "id":34
         },{
            "yx":1613,
            "id":34
         },{
            "yx":1610,
            "id":34
         },{
            "yx":1609,
            "id":34
         },{
            "yx":1608,
            "id":34
         },{
            "yx":1607,
            "id":34
         },{
            "yx":1606,
            "id":34
         },{
            "yx":1605,
            "id":34
         },{
            "yx":1604,
            "id":34
         },{
            "yx":1517,
            "id":34
         },{
            "yx":1516,
            "id":31
         },{
            "yx":1505,
            "id":31
         },{
            "yx":1504,
            "id":34
         },{
            "yx":1417,
            "id":34
         },{
            "yx":1411,
            "id":529
         },{
            "yx":1404,
            "id":34
         },{
            "yx":1317,
            "id":34
         },{
            "yx":1304,
            "id":34
         },{
            "yx":1219,
            "id":529
         },{
            "yx":1218,
            "id":113
         },{
            "yx":1217,
            "id":34
         },{
            "yx":1215,
            "id":504
         },{
            "yx":1214,
            "id":504
         },{
            "yx":1208,
            "id":129
         },{
            "yx":1204,
            "id":34
         },{
            "yx":1119,
            "id":529
         },{
            "yx":1114,
            "id":504
         },{
            "yx":1110,
            "id":82
         },{
            "yx":1104,
            "id":34
         },{
            "yx":1019,
            "id":529
         },{
            "yx":1004,
            "id":34
         },{
            "yx":1003,
            "id":113
         },{
            "yx":1002,
            "id":529
         },{
            "yx":918,
            "id":113
         },{
            "yx":917,
            "id":34
         },{
            "yx":915,
            "id":529
         },{
            "yx":906,
            "id":529
         },{
            "yx":817,
            "id":34
         },{
            "yx":802,
            "id":529
         },{
            "yx":717,
            "id":34
         },{
            "yx":704,
            "id":34
         },{
            "yx":703,
            "id":113
         },{
            "yx":702,
            "id":529
         },{
            "yx":617,
            "id":34
         },{
            "yx":614,
            "id":120
         },{
            "yx":606,
            "id":505
         },{
            "yx":604,
            "id":34
         },{
            "yx":517,
            "id":34
         },{
            "yx":510,
            "id":529
         },{
            "yx":507,
            "id":505
         },{
            "yx":506,
            "id":505
         },{
            "yx":504,
            "id":34
         },{
            "yx":417,
            "id":34
         },{
            "yx":416,
            "id":31
         },{
            "yx":405,
            "id":31
         },{
            "yx":404,
            "id":34
         },{
            "yx":317,
            "id":34
         },{
            "yx":316,
            "id":34
         },{
            "yx":315,
            "id":34
         },{
            "yx":314,
            "id":34
         },{
            "yx":313,
            "id":34
         },{
            "yx":312,
            "id":34
         },{
            "yx":309,
            "id":34
         },{
            "yx":308,
            "id":34
         },{
            "yx":307,
            "id":34
         },{
            "yx":306,
            "id":34
         },{
            "yx":305,
            "id":34
         },{
            "yx":304,
            "id":34
         },{
            "yx":212,
            "id":113
         },{
            "yx":209,
            "id":113
         },{
            "yx":110,
            "id":529
         },{
            "yx":109,
            "id":529
         },{
            "yx":108,
            "id":529
         }];
         MapInitializer.cleanBorderTiles();
         spawnSavedQuest(_loc1_,Constants.ID_BUILDING_TREASURE_CHEST);
      }
      
      public static function spawnQuestTrollCamp02() : void
      {
         var _loc1_:Array = [{
            "yx":1919,
            "id":34
         },{
            "yx":1918,
            "id":34
         },{
            "yx":1917,
            "id":34
         },{
            "yx":1916,
            "id":34
         },{
            "yx":1915,
            "id":34
         },{
            "yx":1914,
            "id":34
         },{
            "yx":1913,
            "id":34
         },{
            "yx":1912,
            "id":34
         },{
            "yx":1911,
            "id":34
         },{
            "yx":1910,
            "id":34
         },{
            "yx":1909,
            "id":34
         },{
            "yx":1908,
            "id":34
         },{
            "yx":1907,
            "id":34
         },{
            "yx":1906,
            "id":34
         },{
            "yx":1819,
            "id":34
         },{
            "yx":1818,
            "id":31
         },{
            "yx":1806,
            "id":31
         },{
            "yx":1805,
            "id":34
         },{
            "yx":1719,
            "id":34
         },{
            "yx":1707,
            "id":113
         },{
            "yx":1704,
            "id":34
         },{
            "yx":1616,
            "id":529
         },{
            "yx":1615,
            "id":529
         },{
            "yx":1603,
            "id":34
         },{
            "yx":1516,
            "id":529
         },{
            "yx":1515,
            "id":529
         },{
            "yx":1512,
            "id":84
         },{
            "yx":1502,
            "id":34
         },{
            "yx":1416,
            "id":529
         },{
            "yx":1415,
            "id":529
         },{
            "yx":1407,
            "id":1
         },{
            "yx":1401,
            "id":34
         },{
            "yx":1316,
            "id":529
         },{
            "yx":1315,
            "id":529
         },{
            "yx":1303,
            "id":529
         },{
            "yx":1301,
            "id":31
         },{
            "yx":1300,
            "id":34
         },{
            "yx":1219,
            "id":34
         },{
            "yx":1216,
            "id":529
         },{
            "yx":1215,
            "id":529
         },{
            "yx":1207,
            "id":1
         },{
            "yx":1200,
            "id":34
         },{
            "yx":1119,
            "id":34
         },{
            "yx":1101,
            "id":34
         },{
            "yx":1100,
            "id":34
         },{
            "yx":1019,
            "id":34
         },{
            "yx":1018,
            "id":31
         },{
            "yx":1012,
            "id":114
         },{
            "yx":1011,
            "id":1
         },{
            "yx":1009,
            "id":1
         },{
            "yx":1007,
            "id":114
         },{
            "yx":1001,
            "id":34
         },{
            "yx":918,
            "id":34
         },{
            "yx":912,
            "id":113
         },{
            "yx":902,
            "id":34
         },{
            "yx":901,
            "id":34
         },{
            "yx":817,
            "id":34
         },{
            "yx":804,
            "id":31
         },{
            "yx":803,
            "id":34
         },{
            "yx":802,
            "id":34
         },{
            "yx":716,
            "id":34
         },{
            "yx":704,
            "id":34
         },{
            "yx":703,
            "id":34
         },{
            "yx":605,
            "id":34
         },{
            "yx":604,
            "id":34
         },{
            "yx":510,
            "id":529
         },{
            "yx":507,
            "id":31
         },{
            "yx":506,
            "id":34
         },{
            "yx":505,
            "id":34
         },{
            "yx":407,
            "id":34
         },{
            "yx":406,
            "id":34
         },{
            "yx":312,
            "id":34
         },{
            "yx":308,
            "id":34
         },{
            "yx":307,
            "id":34
         },{
            "yx":211,
            "id":34
         },{
            "yx":210,
            "id":31
         },{
            "yx":209,
            "id":34
         },{
            "yx":208,
            "id":34
         },{
            "yx":110,
            "id":34
         },{
            "yx":109,
            "id":34
         }];
         MapInitializer.cleanBorderTiles();
         spawnSavedQuest(_loc1_,Constants.ID_BUILDING_PRISONER_VILLAGERS);
      }
      
      public static function spawnQuestTrollCamp03() : void
      {
         var _loc1_:Array = [{
            "yx":1939,
            "id":517
         },{
            "yx":1936,
            "id":518
         },{
            "yx":1837,
            "id":518
         },{
            "yx":1836,
            "id":517
         },{
            "yx":1739,
            "id":94
         },{
            "yx":1737,
            "id":518
         },{
            "yx":1735,
            "id":518
         },{
            "yx":1638,
            "id":518
         },{
            "yx":1637,
            "id":517
         },{
            "yx":1636,
            "id":518
         },{
            "yx":1635,
            "id":518
         },{
            "yx":1634,
            "id":518
         },{
            "yx":1211,
            "id":114
         },{
            "yx":1112,
            "id":525
         },{
            "yx":1111,
            "id":130
         },{
            "yx":1110,
            "id":525
         },{
            "yx":1011,
            "id":525
         },{
            "yx":129,
            "id":20
         }];
         MapInitializer.cleanBorderTiles();
         spawnSavedQuest(_loc1_,Constants.ID_BUILDING_PRISONER_ARCHERS);
      }
      
      public static function spawnQuestKaspar2() : void
      {
         var _loc1_:Array = [{
            "yx":1608,
            "id":530
         },{
            "yx":1607,
            "id":530
         },{
            "yx":1508,
            "id":31
         },{
            "yx":1412,
            "id":525
         },{
            "yx":1411,
            "id":31
         },{
            "yx":1410,
            "id":108
         },{
            "yx":1409,
            "id":108
         },{
            "yx":1408,
            "id":108
         },{
            "yx":1407,
            "id":108
         },{
            "yx":1312,
            "id":527
         },{
            "yx":1311,
            "id":31
         },{
            "yx":1310,
            "id":100
         },{
            "yx":1309,
            "id":100
         },{
            "yx":1308,
            "id":100
         },{
            "yx":1307,
            "id":100
         },{
            "yx":1306,
            "id":108
         },{
            "yx":1214,
            "id":526
         },{
            "yx":1213,
            "id":527
         },{
            "yx":1212,
            "id":526
         },{
            "yx":1206,
            "id":100
         },{
            "yx":1205,
            "id":108
         },{
            "yx":1114,
            "id":31
         },{
            "yx":1113,
            "id":31
         },{
            "yx":1105,
            "id":100
         },{
            "yx":1104,
            "id":108
         },{
            "yx":1014,
            "id":108
         },{
            "yx":1013,
            "id":100
         },{
            "yx":1007,
            "id":68
         },{
            "yx":1006,
            "id":525
         },{
            "yx":1004,
            "id":100
         },{
            "yx":1003,
            "id":108
         },{
            "yx":916,
            "id":530
         },{
            "yx":914,
            "id":108
         },{
            "yx":913,
            "id":100
         },{
            "yx":907,
            "id":525
         },{
            "yx":906,
            "id":525
         },{
            "yx":904,
            "id":100
         },{
            "yx":903,
            "id":108
         },{
            "yx":902,
            "id":31
         },{
            "yx":901,
            "id":530
         },{
            "yx":816,
            "id":530
         },{
            "yx":815,
            "id":31
         },{
            "yx":814,
            "id":108
         },{
            "yx":813,
            "id":100
         },{
            "yx":810,
            "id":86
         },{
            "yx":804,
            "id":100
         },{
            "yx":803,
            "id":108
         },{
            "yx":801,
            "id":530
         },{
            "yx":714,
            "id":108
         },{
            "yx":713,
            "id":100
         },{
            "yx":704,
            "id":100
         },{
            "yx":703,
            "id":108
         },{
            "yx":613,
            "id":108
         },{
            "yx":612,
            "id":100
         },{
            "yx":606,
            "id":104
         },{
            "yx":605,
            "id":104
         },{
            "yx":604,
            "id":100
         },{
            "yx":603,
            "id":108
         },{
            "yx":512,
            "id":108
         },{
            "yx":511,
            "id":100
         },{
            "yx":506,
            "id":104
         },{
            "yx":505,
            "id":104
         },{
            "yx":504,
            "id":100
         },{
            "yx":503,
            "id":108
         },{
            "yx":411,
            "id":108
         },{
            "yx":410,
            "id":100
         },{
            "yx":409,
            "id":100
         },{
            "yx":408,
            "id":100
         },{
            "yx":407,
            "id":100
         },{
            "yx":406,
            "id":100
         },{
            "yx":405,
            "id":100
         },{
            "yx":404,
            "id":100
         },{
            "yx":403,
            "id":108
         },{
            "yx":310,
            "id":108
         },{
            "yx":309,
            "id":108
         },{
            "yx":308,
            "id":108
         },{
            "yx":307,
            "id":108
         },{
            "yx":306,
            "id":108
         },{
            "yx":305,
            "id":108
         },{
            "yx":304,
            "id":108
         },{
            "yx":303,
            "id":108
         },{
            "yx":209,
            "id":31
         },{
            "yx":109,
            "id":530
         },{
            "yx":108,
            "id":530
         }];
         MapInitializer.cleanBorderTiles();
         spawnSavedQuest(_loc1_,Constants.ID_BUILDING_TREASURE_CQ2);
      }
      
      public static function spawnQuestKaspar4() : void
      {
         var _loc1_:Array = [{
            "yx":1814,
            "id":114
         },{
            "yx":1719,
            "id":35
         },{
            "yx":1718,
            "id":35
         },{
            "yx":1717,
            "id":35
         },{
            "yx":1716,
            "id":35
         },{
            "yx":1715,
            "id":35
         },{
            "yx":1714,
            "id":35
         },{
            "yx":1710,
            "id":114
         },{
            "yx":1709,
            "id":35
         },{
            "yx":1708,
            "id":35
         },{
            "yx":1707,
            "id":35
         },{
            "yx":1706,
            "id":35
         },{
            "yx":1705,
            "id":35
         },{
            "yx":1704,
            "id":35
         },{
            "yx":1703,
            "id":35
         },{
            "yx":1702,
            "id":35
         },{
            "yx":1701,
            "id":35
         },{
            "yx":1700,
            "id":35
         },{
            "yx":1619,
            "id":35
         },{
            "yx":1618,
            "id":30
         },{
            "yx":1601,
            "id":30
         },{
            "yx":1600,
            "id":35
         },{
            "yx":1519,
            "id":35
         },{
            "yx":1505,
            "id":1
         },{
            "yx":1500,
            "id":35
         },{
            "yx":1419,
            "id":35
         },{
            "yx":1414,
            "id":529
         },{
            "yx":1413,
            "id":529
         },{
            "yx":1412,
            "id":529
         },{
            "yx":1411,
            "id":529
         },{
            "yx":1410,
            "id":529
         },{
            "yx":1409,
            "id":529
         },{
            "yx":1408,
            "id":529
         },{
            "yx":1407,
            "id":529
         },{
            "yx":1406,
            "id":529
         },{
            "yx":1400,
            "id":35
         },{
            "yx":1319,
            "id":35
         },{
            "yx":1300,
            "id":35
         },{
            "yx":1219,
            "id":35
         },{
            "yx":1216,
            "id":114
         },{
            "yx":1200,
            "id":35
         },{
            "yx":1119,
            "id":35
         },{
            "yx":1100,
            "id":35
         },{
            "yx":1019,
            "id":35
         },{
            "yx":1013,
            "id":31
         },{
            "yx":1012,
            "id":104
         },{
            "yx":1011,
            "id":115
         },{
            "yx":1009,
            "id":115
         },{
            "yx":1008,
            "id":104
         },{
            "yx":1007,
            "id":104
         },{
            "yx":1006,
            "id":31
         },{
            "yx":1001,
            "id":114
         },{
            "yx":1000,
            "id":35
         },{
            "yx":919,
            "id":35
         },{
            "yx":913,
            "id":66
         },{
            "yx":912,
            "id":104
         },{
            "yx":911,
            "id":66
         },{
            "yx":909,
            "id":66
         },{
            "yx":908,
            "id":66
         },{
            "yx":907,
            "id":104
         },{
            "yx":906,
            "id":66
         },{
            "yx":902,
            "id":529
         },{
            "yx":819,
            "id":35
         },{
            "yx":816,
            "id":529
         },{
            "yx":813,
            "id":66
         },{
            "yx":812,
            "id":104
         },{
            "yx":811,
            "id":66
         },{
            "yx":810,
            "id":82
         },{
            "yx":807,
            "id":104
         },{
            "yx":806,
            "id":66
         },{
            "yx":719,
            "id":35
         },{
            "yx":713,
            "id":66
         },{
            "yx":712,
            "id":104
         },{
            "yx":711,
            "id":66
         },{
            "yx":707,
            "id":104
         },{
            "yx":706,
            "id":66
         },{
            "yx":702,
            "id":529
         },{
            "yx":700,
            "id":35
         },{
            "yx":616,
            "id":529
         },{
            "yx":613,
            "id":66
         },{
            "yx":612,
            "id":104
         },{
            "yx":611,
            "id":66
         },{
            "yx":607,
            "id":104
         },{
            "yx":600,
            "id":35
         },{
            "yx":513,
            "id":66
         },{
            "yx":512,
            "id":104
         },{
            "yx":511,
            "id":104
         },{
            "yx":510,
            "id":104
         },{
            "yx":509,
            "id":104
         },{
            "yx":508,
            "id":104
         },{
            "yx":507,
            "id":104
         },{
            "yx":506,
            "id":66
         },{
            "yx":500,
            "id":35
         },{
            "yx":419,
            "id":35
         },{
            "yx":413,
            "id":31
         },{
            "yx":412,
            "id":66
         },{
            "yx":411,
            "id":66
         },{
            "yx":410,
            "id":66
         },{
            "yx":409,
            "id":66
         },{
            "yx":408,
            "id":66
         },{
            "yx":407,
            "id":66
         },{
            "yx":406,
            "id":31
         },{
            "yx":400,
            "id":35
         },{
            "yx":319,
            "id":35
         },{
            "yx":316,
            "id":130
         },{
            "yx":301,
            "id":114
         },{
            "yx":300,
            "id":35
         },{
            "yx":219,
            "id":35
         },{
            "yx":209,
            "id":529
         },{
            "yx":208,
            "id":529
         },{
            "yx":200,
            "id":35
         },{
            "yx":119,
            "id":35
         },{
            "yx":118,
            "id":30
         },{
            "yx":114,
            "id":114
         },{
            "yx":101,
            "id":30
         },{
            "yx":100,
            "id":35
         },{
            "yx":19,
            "id":35
         },{
            "yx":18,
            "id":35
         },{
            "yx":17,
            "id":35
         },{
            "yx":16,
            "id":35
         },{
            "yx":15,
            "id":35
         },{
            "yx":14,
            "id":35
         },{
            "yx":13,
            "id":35
         },{
            "yx":12,
            "id":35
         },{
            "yx":11,
            "id":35
         },{
            "yx":10,
            "id":35
         },{
            "yx":7,
            "id":35
         },{
            "yx":6,
            "id":35
         },{
            "yx":5,
            "id":35
         },{
            "yx":4,
            "id":35
         },{
            "yx":3,
            "id":35
         },{
            "yx":2,
            "id":35
         },{
            "yx":1,
            "id":35
         },{
            "yx":0,
            "id":35
         }];
         MapInitializer.cleanBorderTiles();
         if(Base.Player.currentRace == Constants.FACTION_HUMAN)
         {
            spawnSavedQuest(_loc1_,Constants.ID_BUILDING_TREASURE_CQ4);
         }
         else
         {
            spawnSavedQuest(_loc1_,Constants.ID_BUILDING_TROLL_TREASURE_CQ4);
         }
      }
      
      public static function spawnQuestKaspar6() : void
      {
         var _loc1_:Array = [{
            "yx":1919,
            "id":35
         },{
            "yx":1918,
            "id":35
         },{
            "yx":1917,
            "id":35
         },{
            "yx":1916,
            "id":35
         },{
            "yx":1915,
            "id":35
         },{
            "yx":1914,
            "id":35
         },{
            "yx":1910,
            "id":35
         },{
            "yx":1909,
            "id":35
         },{
            "yx":1908,
            "id":35
         },{
            "yx":1907,
            "id":35
         },{
            "yx":1906,
            "id":35
         },{
            "yx":1905,
            "id":35
         },{
            "yx":1904,
            "id":35
         },{
            "yx":1819,
            "id":35
         },{
            "yx":1818,
            "id":31
         },{
            "yx":1815,
            "id":31
         },{
            "yx":1814,
            "id":35
         },{
            "yx":1810,
            "id":35
         },{
            "yx":1809,
            "id":31
         },{
            "yx":1805,
            "id":31
         },{
            "yx":1804,
            "id":35
         },{
            "yx":1719,
            "id":35
         },{
            "yx":1714,
            "id":35
         },{
            "yx":1710,
            "id":35
         },{
            "yx":1704,
            "id":35
         },{
            "yx":1619,
            "id":35
         },{
            "yx":1614,
            "id":35
         },{
            "yx":1612,
            "id":31
         },{
            "yx":1610,
            "id":35
         },{
            "yx":1605,
            "id":130
         },{
            "yx":1604,
            "id":35
         },{
            "yx":1519,
            "id":35
         },{
            "yx":1514,
            "id":35
         },{
            "yx":1513,
            "id":35
         },{
            "yx":1512,
            "id":35
         },{
            "yx":1511,
            "id":35
         },{
            "yx":1510,
            "id":35
         },{
            "yx":1509,
            "id":529
         },{
            "yx":1504,
            "id":35
         },{
            "yx":1419,
            "id":35
         },{
            "yx":1415,
            "id":529
         },{
            "yx":1409,
            "id":529
         },{
            "yx":1404,
            "id":35
         },{
            "yx":1319,
            "id":35
         },{
            "yx":1315,
            "id":529
         },{
            "yx":1309,
            "id":529
         },{
            "yx":1304,
            "id":35
         },{
            "yx":1219,
            "id":35
         },{
            "yx":1215,
            "id":529
         },{
            "yx":1214,
            "id":35
         },{
            "yx":1213,
            "id":35
         },{
            "yx":1212,
            "id":35
         },{
            "yx":1211,
            "id":35
         },{
            "yx":1210,
            "id":35
         },{
            "yx":1204,
            "id":35
         },{
            "yx":1119,
            "id":35
         },{
            "yx":1114,
            "id":35
         },{
            "yx":1112,
            "id":31
         },{
            "yx":1110,
            "id":35
         },{
            "yx":1108,
            "id":82
         },{
            "yx":1104,
            "id":35
         },{
            "yx":1019,
            "id":35
         },{
            "yx":1014,
            "id":35
         },{
            "yx":1010,
            "id":35
         },{
            "yx":1004,
            "id":35
         },{
            "yx":919,
            "id":35
         },{
            "yx":914,
            "id":35
         },{
            "yx":910,
            "id":35
         },{
            "yx":904,
            "id":35
         },{
            "yx":819,
            "id":35
         },{
            "yx":814,
            "id":35
         },{
            "yx":810,
            "id":35
         },{
            "yx":805,
            "id":114
         },{
            "yx":804,
            "id":35
         },{
            "yx":719,
            "id":35
         },{
            "yx":717,
            "id":529
         },{
            "yx":716,
            "id":529
         },{
            "yx":715,
            "id":529
         },{
            "yx":714,
            "id":35
         },{
            "yx":709,
            "id":31
         },{
            "yx":708,
            "id":105
         },{
            "yx":707,
            "id":105
         },{
            "yx":706,
            "id":105
         },{
            "yx":705,
            "id":31
         },{
            "yx":704,
            "id":35
         },{
            "yx":619,
            "id":35
         },{
            "yx":614,
            "id":35
         },{
            "yx":610,
            "id":35
         },{
            "yx":609,
            "id":35
         },{
            "yx":608,
            "id":35
         },{
            "yx":607,
            "id":35
         },{
            "yx":606,
            "id":35
         },{
            "yx":605,
            "id":35
         },{
            "yx":604,
            "id":35
         },{
            "yx":519,
            "id":35
         },{
            "yx":515,
            "id":114
         },{
            "yx":514,
            "id":35
         },{
            "yx":419,
            "id":35
         },{
            "yx":418,
            "id":31
         },{
            "yx":415,
            "id":31
         },{
            "yx":414,
            "id":35
         },{
            "yx":319,
            "id":35
         },{
            "yx":318,
            "id":35
         },{
            "yx":315,
            "id":35
         },{
            "yx":314,
            "id":35
         }];
         MapInitializer.cleanBorderTiles();
         if(Base.Player.currentRace == Constants.FACTION_HUMAN)
         {
            spawnSavedQuest(_loc1_,Constants.ID_BUILDING_TREASURE_CQ6);
         }
         else
         {
            spawnSavedQuest(_loc1_,Constants.ID_BUILDING_TROLL_TREASURE_CQ6);
         }
      }
      
      public static function spawnQuestKaspar7() : void
      {
         var _loc1_:Array = [{
            "yx":1919,
            "id":36
         },{
            "yx":1918,
            "id":36
         },{
            "yx":1917,
            "id":36
         },{
            "yx":1916,
            "id":36
         },{
            "yx":1915,
            "id":36
         },{
            "yx":1906,
            "id":36
         },{
            "yx":1905,
            "id":36
         },{
            "yx":1904,
            "id":36
         },{
            "yx":1903,
            "id":36
         },{
            "yx":1902,
            "id":36
         },{
            "yx":1819,
            "id":36
         },{
            "yx":1815,
            "id":36
         },{
            "yx":1814,
            "id":36
         },{
            "yx":1813,
            "id":36
         },{
            "yx":1812,
            "id":36
         },{
            "yx":1811,
            "id":36
         },{
            "yx":1810,
            "id":36
         },{
            "yx":1809,
            "id":36
         },{
            "yx":1808,
            "id":36
         },{
            "yx":1807,
            "id":36
         },{
            "yx":1806,
            "id":36
         },{
            "yx":1803,
            "id":32
         },{
            "yx":1802,
            "id":36
         },{
            "yx":1719,
            "id":36
         },{
            "yx":1717,
            "id":32
         },{
            "yx":1712,
            "id":1
         },{
            "yx":1709,
            "id":1
         },{
            "yx":1707,
            "id":2
         },{
            "yx":1702,
            "id":36
         },{
            "yx":1619,
            "id":36
         },{
            "yx":1605,
            "id":525
         },{
            "yx":1603,
            "id":131
         },{
            "yx":1602,
            "id":36
         },{
            "yx":1519,
            "id":36
         },{
            "yx":1518,
            "id":36
         },{
            "yx":1515,
            "id":525
         },{
            "yx":1514,
            "id":525
         },{
            "yx":1505,
            "id":525
         },{
            "yx":1503,
            "id":36
         },{
            "yx":1502,
            "id":36
         },{
            "yx":1418,
            "id":36
         },{
            "yx":1415,
            "id":525
         },{
            "yx":1405,
            "id":525
         },{
            "yx":1403,
            "id":36
         },{
            "yx":1318,
            "id":36
         },{
            "yx":1308,
            "id":114
         },{
            "yx":1303,
            "id":36
         },{
            "yx":1219,
            "id":113
         },{
            "yx":1218,
            "id":36
         },{
            "yx":1216,
            "id":101
         },{
            "yx":1215,
            "id":101
         },{
            "yx":1213,
            "id":35
         },{
            "yx":1212,
            "id":35
         },{
            "yx":1211,
            "id":35
         },{
            "yx":1210,
            "id":35
         },{
            "yx":1209,
            "id":35
         },{
            "yx":1208,
            "id":35
         },{
            "yx":1205,
            "id":101
         },{
            "yx":1204,
            "id":101
         },{
            "yx":1203,
            "id":36
         },{
            "yx":1202,
            "id":113
         },{
            "yx":1113,
            "id":35
         },{
            "yx":1119,
            "id":525
         },{
            "yx":1118,
            "id":525
         },{
            "yx":1111,
            "id":238
         },{
            "yx":1103,
            "id":525
         },{
            "yx":1102,
            "id":525
         },{
            "yx":1108,
            "id":35
         },{
            "yx":1035,
            "id":20
         },{
            "yx":1019,
            "id":525
         },{
            "yx":1018,
            "id":525
         },{
            "yx":1013,
            "id":35
         },{
            "yx":1008,
            "id":35
         },{
            "yx":1003,
            "id":525
         },{
            "yx":1002,
            "id":525
         },{
            "yx":919,
            "id":525
         },{
            "yx":918,
            "id":525
         },{
            "yx":913,
            "id":35
         },{
            "yx":908,
            "id":35
         },{
            "yx":903,
            "id":525
         },{
            "yx":902,
            "id":525
         },{
            "yx":819,
            "id":113
         },{
            "yx":818,
            "id":36
         },{
            "yx":817,
            "id":101
         },{
            "yx":816,
            "id":101
         },{
            "yx":814,
            "id":114
         },{
            "yx":813,
            "id":35
         },{
            "yx":812,
            "id":35
         },{
            "yx":811,
            "id":35
         },{
            "yx":810,
            "id":35
         },{
            "yx":809,
            "id":35
         },{
            "yx":808,
            "id":35
         },{
            "yx":805,
            "id":101
         },{
            "yx":804,
            "id":101
         },{
            "yx":803,
            "id":36
         },{
            "yx":802,
            "id":113
         },{
            "yx":718,
            "id":36
         },{
            "yx":708,
            "id":114
         },{
            "yx":703,
            "id":36
         },{
            "yx":618,
            "id":36
         },{
            "yx":605,
            "id":525
         },{
            "yx":603,
            "id":36
         },{
            "yx":519,
            "id":36
         },{
            "yx":518,
            "id":36
         },{
            "yx":515,
            "id":525
         },{
            "yx":513,
            "id":525
         },{
            "yx":512,
            "id":525
         },{
            "yx":505,
            "id":525
         },{
            "yx":503,
            "id":36
         },{
            "yx":502,
            "id":36
         },{
            "yx":419,
            "id":36
         },{
            "yx":415,
            "id":2
         },{
            "yx":411,
            "id":105
         },{
            "yx":410,
            "id":67
         },{
            "yx":409,
            "id":67
         },{
            "yx":408,
            "id":67
         },{
            "yx":407,
            "id":105
         },{
            "yx":405,
            "id":525
         },{
            "yx":402,
            "id":36
         },{
            "yx":319,
            "id":36
         },{
            "yx":311,
            "id":105
         },{
            "yx":310,
            "id":67
         },{
            "yx":309,
            "id":119
         },{
            "yx":308,
            "id":67
         },{
            "yx":307,
            "id":105
         },{
            "yx":303,
            "id":131
         },{
            "yx":302,
            "id":36
         },{
            "yx":219,
            "id":36
         },{
            "yx":218,
            "id":32
         },{
            "yx":216,
            "id":113
         },{
            "yx":215,
            "id":36
         },{
            "yx":214,
            "id":36
         },{
            "yx":213,
            "id":36
         },{
            "yx":212,
            "id":36
         },{
            "yx":211,
            "id":36
         },{
            "yx":210,
            "id":36
         },{
            "yx":209,
            "id":36
         },{
            "yx":208,
            "id":36
         },{
            "yx":207,
            "id":36
         },{
            "yx":206,
            "id":36
         },{
            "yx":203,
            "id":32
         },{
            "yx":202,
            "id":36
         },{
            "yx":119,
            "id":36
         },{
            "yx":118,
            "id":36
         },{
            "yx":117,
            "id":36
         },{
            "yx":116,
            "id":36
         },{
            "yx":115,
            "id":36
         },{
            "yx":106,
            "id":36
         },{
            "yx":105,
            "id":36
         },{
            "yx":104,
            "id":36
         },{
            "yx":103,
            "id":36
         },{
            "yx":102,
            "id":36
         }];
         MapInitializer.cleanBorderTiles();
         spawnSavedQuest(_loc1_,Constants.ID_BUILDING_TREASURE_CQ4);
      }
      
      public static function spawnQuestKaspar8() : void
      {
         var _loc1_:Array = [{
            "yx":1919,
            "id":35
         },{
            "yx":1918,
            "id":35
         },{
            "yx":1917,
            "id":35
         },{
            "yx":1913,
            "id":35
         },{
            "yx":1912,
            "id":35
         },{
            "yx":1911,
            "id":35
         },{
            "yx":1910,
            "id":35
         },{
            "yx":1909,
            "id":35
         },{
            "yx":1908,
            "id":35
         },{
            "yx":1907,
            "id":35
         },{
            "yx":1906,
            "id":35
         },{
            "yx":1905,
            "id":35
         },{
            "yx":1904,
            "id":35
         },{
            "yx":1903,
            "id":35
         },{
            "yx":1902,
            "id":35
         },{
            "yx":1819,
            "id":35
         },{
            "yx":1818,
            "id":30
         },{
            "yx":1813,
            "id":30
         },{
            "yx":1804,
            "id":35
         },{
            "yx":1803,
            "id":30
         },{
            "yx":1802,
            "id":35
         },{
            "yx":1719,
            "id":35
         },{
            "yx":1704,
            "id":35
         },{
            "yx":1703,
            "id":35
         },{
            "yx":1702,
            "id":35
         },{
            "yx":1605,
            "id":35
         },{
            "yx":1602,
            "id":35
         },{
            "yx":1512,
            "id":526
         },{
            "yx":1506,
            "id":35
         },{
            "yx":1502,
            "id":35
         },{
            "yx":1413,
            "id":526
         },{
            "yx":1412,
            "id":526
         },{
            "yx":1411,
            "id":526
         },{
            "yx":1407,
            "id":35
         },{
            "yx":1402,
            "id":35
         },{
            "yx":1319,
            "id":35
         },{
            "yx":1318,
            "id":30
         },{
            "yx":1314,
            "id":526
         },{
            "yx":1313,
            "id":526
         },{
            "yx":1312,
            "id":526
         },{
            "yx":1311,
            "id":526
         },{
            "yx":1310,
            "id":526
         },{
            "yx":1308,
            "id":35
         },{
            "yx":1302,
            "id":35
         },{
            "yx":1219,
            "id":35
         },{
            "yx":1215,
            "id":526
         },{
            "yx":1214,
            "id":526
         },{
            "yx":1213,
            "id":526
         },{
            "yx":1212,
            "id":526
         },{
            "yx":1211,
            "id":526
         },{
            "yx":1202,
            "id":35
         },{
            "yx":1200,
            "id":527
         },{
            "yx":1119,
            "id":35
         },{
            "yx":1114,
            "id":526
         },{
            "yx":1113,
            "id":526
         },{
            "yx":1112,
            "id":526
         },{
            "yx":1107,
            "id":103
         },{
            "yx":1102,
            "id":35
         },{
            "yx":1019,
            "id":35
         },{
            "yx":1013,
            "id":526
         },{
            "yx":1008,
            "id":65
         },{
            "yx":1007,
            "id":65
         },{
            "yx":1006,
            "id":103
         },{
            "yx":1003,
            "id":30
         },{
            "yx":1002,
            "id":35
         },{
            "yx":919,
            "id":35
         },{
            "yx":909,
            "id":83
         },{
            "yx":907,
            "id":65
         },{
            "yx":906,
            "id":103
         },{
            "yx":902,
            "id":35
         },{
            "yx":835,
            "id":20
         },{
            "yx":819,
            "id":35
         },{
            "yx":813,
            "id":35
         },{
            "yx":810,
            "id":65
         },{
            "yx":807,
            "id":65
         },{
            "yx":806,
            "id":103
         },{
            "yx":802,
            "id":35
         },{
            "yx":719,
            "id":35
         },{
            "yx":714,
            "id":35
         },{
            "yx":711,
            "id":103
         },{
            "yx":710,
            "id":65
         },{
            "yx":709,
            "id":65
         },{
            "yx":708,
            "id":65
         },{
            "yx":707,
            "id":103
         },{
            "yx":706,
            "id":103
         },{
            "yx":702,
            "id":35
         },{
            "yx":619,
            "id":35
         },{
            "yx":615,
            "id":35
         },{
            "yx":610,
            "id":103
         },{
            "yx":609,
            "id":103
         },{
            "yx":608,
            "id":103
         },{
            "yx":607,
            "id":103
         },{
            "yx":606,
            "id":103
         },{
            "yx":602,
            "id":35
         },{
            "yx":519,
            "id":35
         },{
            "yx":516,
            "id":35
         },{
            "yx":502,
            "id":35
         },{
            "yx":500,
            "id":527
         },{
            "yx":419,
            "id":35
         },{
            "yx":418,
            "id":35
         },{
            "yx":417,
            "id":35
         },{
            "yx":403,
            "id":35
         },{
            "yx":402,
            "id":35
         },{
            "yx":319,
            "id":35
         },{
            "yx":318,
            "id":30
         },{
            "yx":317,
            "id":35
         },{
            "yx":310,
            "id":30
         },{
            "yx":304,
            "id":35
         },{
            "yx":303,
            "id":30
         },{
            "yx":302,
            "id":35
         },{
            "yx":219,
            "id":35
         },{
            "yx":218,
            "id":35
         },{
            "yx":217,
            "id":35
         },{
            "yx":216,
            "id":35
         },{
            "yx":215,
            "id":35
         },{
            "yx":214,
            "id":35
         },{
            "yx":213,
            "id":35
         },{
            "yx":212,
            "id":35
         },{
            "yx":211,
            "id":35
         },{
            "yx":210,
            "id":35
         },{
            "yx":209,
            "id":35
         },{
            "yx":208,
            "id":35
         },{
            "yx":207,
            "id":35
         },{
            "yx":206,
            "id":35
         },{
            "yx":205,
            "id":35
         },{
            "yx":204,
            "id":35
         },{
            "yx":203,
            "id":35
         },{
            "yx":202,
            "id":35
         },{
            "yx":11,
            "id":527
         },{
            "yx":4,
            "id":527
         }];
         MapInitializer.cleanBorderTiles();
         spawnSavedQuest(_loc1_,Constants.ID_BUILDING_PRISONER_PRINCESS);
      }
      
      public static function spawnQuestKaspar9() : void
      {
         var _loc1_:Array = [{
            "yx":1714,
            "id":35
         },{
            "yx":1713,
            "id":35
         },{
            "yx":1712,
            "id":35
         },{
            "yx":1711,
            "id":35
         },{
            "yx":1710,
            "id":35
         },{
            "yx":1709,
            "id":35
         },{
            "yx":1708,
            "id":35
         },{
            "yx":1707,
            "id":35
         },{
            "yx":1706,
            "id":35
         },{
            "yx":1705,
            "id":35
         },{
            "yx":1704,
            "id":35
         },{
            "yx":1703,
            "id":35
         },{
            "yx":1615,
            "id":525
         },{
            "yx":1614,
            "id":30
         },{
            "yx":1609,
            "id":30
         },{
            "yx":1604,
            "id":30
         },{
            "yx":1603,
            "id":35
         },{
            "yx":1516,
            "id":525
         },{
            "yx":1515,
            "id":525
         },{
            "yx":1503,
            "id":35
         },{
            "yx":1417,
            "id":35
         },{
            "yx":1416,
            "id":30
         },{
            "yx":1413,
            "id":525
         },{
            "yx":1412,
            "id":105
         },{
            "yx":1411,
            "id":525
         },{
            "yx":1410,
            "id":105
         },{
            "yx":1409,
            "id":525
         },{
            "yx":1408,
            "id":105
         },{
            "yx":1403,
            "id":35
         },{
            "yx":1317,
            "id":35
         },{
            "yx":1314,
            "id":525
         },{
            "yx":1313,
            "id":104
         },{
            "yx":1309,
            "id":104
         },{
            "yx":1308,
            "id":525
         },{
            "yx":1303,
            "id":35
         },{
            "yx":1217,
            "id":35
         },{
            "yx":1214,
            "id":105
         },{
            "yx":1212,
            "id":105
         },{
            "yx":1211,
            "id":525
         },{
            "yx":1210,
            "id":105
         },{
            "yx":1208,
            "id":105
         },{
            "yx":1203,
            "id":35
         },{
            "yx":1117,
            "id":35
         },{
            "yx":1114,
            "id":525
         },{
            "yx":1112,
            "id":525
         },{
            "yx":1111,
            "id":107
         },{
            "yx":1110,
            "id":525
         },{
            "yx":1108,
            "id":525
         },{
            "yx":1103,
            "id":35
         },{
            "yx":1017,
            "id":35
         },{
            "yx":1014,
            "id":105
         },{
            "yx":1012,
            "id":105
         },{
            "yx":1011,
            "id":525
         },{
            "yx":1010,
            "id":105
         },{
            "yx":1008,
            "id":105
         },{
            "yx":1003,
            "id":35
         },{
            "yx":917,
            "id":35
         },{
            "yx":916,
            "id":30
         },{
            "yx":914,
            "id":525
         },{
            "yx":913,
            "id":104
         },{
            "yx":909,
            "id":104
         },{
            "yx":908,
            "id":525
         },{
            "yx":906,
            "id":1
         },{
            "yx":903,
            "id":35
         },{
            "yx":817,
            "id":35
         },{
            "yx":814,
            "id":105
         },{
            "yx":813,
            "id":525
         },{
            "yx":812,
            "id":105
         },{
            "yx":811,
            "id":525
         },{
            "yx":810,
            "id":105
         },{
            "yx":809,
            "id":525
         },{
            "yx":808,
            "id":105
         },{
            "yx":803,
            "id":35
         },{
            "yx":734,
            "id":533
         },{
            "yx":717,
            "id":35
         },{
            "yx":703,
            "id":35
         },{
            "yx":617,
            "id":35
         },{
            "yx":609,
            "id":1
         },{
            "yx":604,
            "id":30
         },{
            "yx":603,
            "id":35
         },{
            "yx":602,
            "id":35
         },{
            "yx":601,
            "id":35
         },{
            "yx":600,
            "id":35
         },{
            "yx":517,
            "id":35
         },{
            "yx":501,
            "id":30
         },{
            "yx":500,
            "id":35
         },{
            "yx":417,
            "id":35
         },{
            "yx":416,
            "id":30
         },{
            "yx":406,
            "id":30
         },{
            "yx":404,
            "id":237
         },{
            "yx":400,
            "id":35
         },{
            "yx":317,
            "id":35
         },{
            "yx":316,
            "id":35
         },{
            "yx":315,
            "id":35
         },{
            "yx":314,
            "id":35
         },{
            "yx":313,
            "id":35
         },{
            "yx":312,
            "id":35
         },{
            "yx":311,
            "id":35
         },{
            "yx":310,
            "id":35
         },{
            "yx":309,
            "id":35
         },{
            "yx":308,
            "id":35
         },{
            "yx":307,
            "id":35
         },{
            "yx":306,
            "id":35
         },{
            "yx":300,
            "id":35
         },{
            "yx":206,
            "id":35
         },{
            "yx":200,
            "id":35
         },{
            "yx":106,
            "id":35
         },{
            "yx":105,
            "id":30
         },{
            "yx":101,
            "id":30
         },{
            "yx":100,
            "id":35
         },{
            "yx":6,
            "id":35
         },{
            "yx":5,
            "id":35
         },{
            "yx":4,
            "id":35
         },{
            "yx":3,
            "id":35
         },{
            "yx":2,
            "id":35
         },{
            "yx":1,
            "id":35
         },{
            "yx":0,
            "id":35
         }];
         MapInitializer.cleanBorderTiles();
         spawnSavedQuest(_loc1_,Constants.ID_BUILDING_PRISONER_PRINCESS);
      }
      
      public static function takePhoto00() : void
      {
         var _loc1_:* = 0;
         var _loc2_:* = 0;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:Array = null;
         var _loc7_:Object = null;
         var _loc8_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:StaticData = null;
         var _loc11_:String = null;
         _loc6_ = new Array();
         _loc2_ = int(Config.EI_TILES_IN_BIGTILE - 1);
         while(_loc2_ >= 0)
         {
            _loc1_ = int(Config.EI_TILES_IN_BIGTILE - 1);
            while(_loc1_ >= 0)
            {
               _loc5_ = _loc2_ * Config.EI_MAP_WIDTH + _loc1_;
               _loc7_ = Base.Main.tileArray[_loc5_];
               if(_loc7_ != -1 && _loc7_ != null && _loc7_.building != null)
               {
                  _loc10_ = new StaticData(_loc7_.building);
                  _loc6_.push({
                     "yx":_loc5_,
                     "id":_loc10_.id
                  });
                  if(_loc10_.width > 1 || _loc10_.height > 1)
                  {
                     _loc4_ = 0;
                     while(_loc4_ < _loc10_.height)
                     {
                        _loc3_ = 0;
                        while(_loc3_ < _loc10_.width)
                        {
                           Base.Main.tileArray[(_loc2_ - _loc4_) * Config.EI_MAP_WIDTH + (_loc1_ - _loc3_)] = -1;
                           _loc3_++;
                        }
                        _loc4_++;
                     }
                  }
               }
               _loc1_--;
            }
            _loc2_--;
         }
         _loc9_ = int(_loc6_.length);
         _loc11_ = "var arQuest:Array = [";
         _loc8_ = 0;
         while(_loc8_ < _loc9_)
         {
            if(_loc8_ != 0)
            {
               _loc11_ += ",";
            }
            _loc11_ += "{yx:" + _loc6_[_loc8_].yx + ",id:" + _loc6_[_loc8_].id + "}";
            _loc8_++;
         }
         _loc11_ += "];";
         Tracing.Trace(_loc11_);
      }
      
      public static function spawnSavedQuest(param1:Array, param2:int) : void
      {
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:StaticData = null;
         var _loc6_:Object = null;
         var _loc7_:int = 0;
         var _loc8_:IsoElement = null;
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         var _loc11_:int = 0;
         var _loc12_:int = 0;
         var _loc13_:Array = null;
         var _loc14_:int = 0;
         var _loc15_:int = 0;
         var _loc16_:int = 0;
         var _loc17_:int = 0;
         var _loc20_:int = 0;
         var _loc21_:int = 0;
         var _loc22_:int = 0;
         var _loc23_:int = 0;
         var _loc24_:int = 0;
         var _loc25_:Number = NaN;
         var _loc18_:int = Math.floor(Math.random() * (Config.EI_MAP_WIDTH - Config.EI_TILES_IN_BIGTILE));
         var _loc19_:int = Math.floor(Math.random() * 4);
         switch(_loc19_)
         {
            case 0:
               _loc15_ = 0;
               _loc16_ = _loc18_;
               break;
            case 1:
               _loc15_ = Config.EI_MAP_WIDTH - Config.EI_TILES_IN_BIGTILE;
               _loc16_ = _loc18_;
               break;
            case 2:
               _loc15_ = _loc18_;
               _loc16_ = 0;
               break;
            case 3:
               _loc15_ = _loc18_;
               _loc16_ = Config.EI_MAP_HEIGHT - Config.EI_TILES_IN_BIGTILE;
         }
         _loc17_ = _loc16_ * Config.EI_MAP_WIDTH + _loc15_;
         Base.Main.addingBuildings = true;
         _loc4_ = int(param1.length);
         _loc3_ = 0;
         while(_loc3_ < _loc4_)
         {
            _loc5_ = StaticDataLibrary.api.getItem(param1[_loc3_].id);
            _loc20_ = _loc5_.width;
            _loc21_ = _loc5_.height;
            _loc22_ = _loc17_ + param1[_loc3_].yx;
            _loc23_ = 1;
            while(_loc23_ <= _loc20_)
            {
               _loc24_ = 1;
               while(_loc24_ <= _loc21_)
               {
                  _loc25_ = (Math.floor(_loc22_ / Config.EI_MAP_WIDTH) - (_loc24_ - 1)) * Config.EI_MAP_WIDTH + (_loc22_ % Config.EI_MAP_WIDTH - (_loc23_ - 1));
                  _loc6_ = Base.Main.tileArray[_loc25_];
                  if(_loc6_ != -1 && _loc6_ != null && _loc6_.mc != null)
                  {
                     if(_loc6_.mc is IsoBuilding)
                     {
                        Tracing.Trace("Removing " + _loc6_.building.name + " at position [" + _loc25_ + "]");
                        Base.Main.removeElement(_loc25_,false);
                        MapInitializer.removeFromMapNoResources(_loc6_.mc,Constants.SELL_REASON_SPAWN_SAVED_QUEST);
                     }
                     else if(_loc6_.mc is IsoUnit)
                     {
                        if(IsoUnit(_loc6_.mc).PlayerID == Constants.PLAYER_SELF)
                        {
                           Base.Main.storeItem(_loc6_,false,true,true);
                        }
                        else
                        {
                           Base.Main.removeElementByBuildRef(BuildingReference(_loc6_),true);
                           MapInitializer.removeFromMapNoResources(_loc6_.mc,Constants.SELL_REASON_SPAWN_SAVED_QUEST);
                        }
                     }
                  }
                  _loc24_++;
               }
               _loc23_++;
            }
            switch(_loc5_.subcat_functional)
            {
               case Constants.SUBCATFUNC_BUILDING_WALL:
                  _loc13_ = MapInitializer.getIds(Constants.SUBCATFUNC_BUILDING_WALL,MapInitializer.getCurrentEnemyFaction());
                  _loc14_ = Math.floor(Math.random() * _loc13_.length);
                  _loc12_ = int(_loc13_[_loc14_]);
                  _loc5_ = StaticDataLibrary.api.getItem(_loc12_);
                  _loc7_ = int(Constants.PLAYER_ENEMY);
                  break;
               case Constants.SUBCATFUNC_ATREZZO:
               case Constants.SUBCATFUNC_BUILDING_DECO:
                  _loc7_ = int(Constants.PLAYER_NEUTRAL);
                  break;
               case Constants.SUBCATFUNC_TREASURE:
                  _loc5_ = StaticDataLibrary.api.getItem(param2);
                  _loc7_ = int(Constants.PLAYER_NEUTRAL);
                  break;
               case Constants.SUBCATFUNC_UNIT_ARCHER:
               case Constants.SUBCATFUNC_UNIT_FOOTMAN:
               case Constants.SUBCATFUNC_UNIT_MOUNTED:
                  _loc13_ = MapInitializer.getEnemyIds();
                  _loc14_ = Math.floor(Math.random() * _loc13_.length);
                  _loc9_ = int(_loc13_[_loc14_]);
                  _loc5_ = StaticDataLibrary.api.getItem(_loc9_);
                  _loc7_ = int(Constants.PLAYER_ENEMY);
                  break;
               case Constants.SUBCATFUNC_BUILDING_TOWER:
                  _loc13_ = MapInitializer.getIds(Constants.SUBCATFUNC_BUILDING_TOWER,MapInitializer.getCurrentEnemyFaction());
                  _loc14_ = Math.floor(Math.random() * _loc13_.length);
                  _loc10_ = int(_loc13_[_loc14_]);
                  _loc5_ = StaticDataLibrary.api.getItem(_loc10_);
                  _loc7_ = int(Constants.PLAYER_ENEMY);
                  break;
               case Constants.SUBCATFUNC_BUILDING_HOUSE:
                  _loc13_ = MapInitializer.getIds(Constants.SUBCATFUNC_BUILDING_HOUSE,MapInitializer.getCurrentEnemyFaction());
                  _loc14_ = Math.floor(Math.random() * _loc13_.length);
                  _loc11_ = int(_loc13_[_loc14_]);
                  _loc5_ = StaticDataLibrary.api.getItem(_loc11_);
                  _loc7_ = int(Constants.PLAYER_ENEMY);
                  break;
               default:
                  _loc7_ = int(Constants.PLAYER_ENEMY);
            }
            _loc8_ = Base.Main.addElement(_loc17_ + param1[_loc3_].yx,_loc5_,false,false,_loc7_);
            if(_loc8_ != null)
            {
               MapInitializer.buyElementNoResources(_loc8_);
            }
            _loc3_++;
         }
         Base.Main.addingBuildings = false;
      }
      
      public static function spawnCustomQuest(param1:Array, param2:Boolean = false) : void
      {
         var _loc3_:Object = null;
         for each(_loc3_ in param1)
         {
            spawnCustomQuestTile(_loc3_.arElements,_loc3_.yxIni,param2);
         }
      }
      
      public static function spawnCustomQuestTile(param1:Array, param2:int, param3:Boolean = false) : void
      {
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         var _loc7_:int = 0;
         var _loc8_:StaticData = null;
         var _loc9_:Object = null;
         var _loc10_:int = 0;
         var _loc11_:IsoElement = null;
         var _loc12_:int = 0;
         var _loc13_:int = 0;
         var _loc14_:int = 0;
         var _loc15_:Array = null;
         var _loc16_:int = 0;
         var _loc17_:int = 0;
         var _loc18_:int = 0;
         var _loc19_:int = 0;
         var _loc22_:Object = null;
         var _loc20_:int = Math.floor(Math.random() * (Config.EI_MAP_WIDTH - Config.EI_TILES_IN_BIGTILE));
         var _loc21_:int = Math.floor(Math.random() * 4);
         switch(_loc21_)
         {
            case 0:
               _loc17_ = 0;
               _loc18_ = _loc20_;
               break;
            case 1:
               _loc17_ = Config.EI_MAP_WIDTH - Config.EI_TILES_IN_BIGTILE;
               _loc18_ = _loc20_;
               break;
            case 2:
               _loc17_ = _loc20_;
               _loc18_ = 0;
               break;
            case 3:
               _loc17_ = _loc20_;
               _loc18_ = Config.EI_MAP_HEIGHT - Config.EI_TILES_IN_BIGTILE;
         }
         _loc19_ = param2;
         _loc5_ = int(param1.length);
         _loc4_ = 0;
         while(_loc4_ < _loc5_)
         {
            _loc8_ = StaticDataLibrary.api.getItem(param1[_loc4_].id);
            switch(_loc8_.subcat_functional)
            {
               case Constants.SUBCATFUNC_TREASURE:
               case Constants.SUBCATFUNC_ATREZZO:
               case Constants.SUBCATFUNC_BUILDING_DECO:
               case Constants.SUBCATFUNC_ACTIVATOR:
                  _loc10_ = int(Constants.PLAYER_NEUTRAL);
                  break;
               case Constants.SUBCATFUNC_UNIT_ARCHER:
               case Constants.SUBCATFUNC_UNIT_SPECIAL:
               case Constants.SUBCATFUNC_UNIT_FOOTMAN:
               case Constants.SUBCATFUNC_UNIT_MOUNTED:
               case Constants.SUBCATFUNC_UNIT_BOSS:
               case Constants.SUBCATFUNC_UNIT_BOSS_ADD:
                  if(param3 == false)
                  {
                     _loc15_ = MapInitializer.getEnemyIds();
                     _loc16_ = Math.floor(Math.random() * _loc15_.length);
                     _loc12_ = int(_loc15_[_loc16_]);
                     _loc8_ = StaticDataLibrary.api.getItem(_loc12_);
                  }
                  _loc10_ = int(Constants.PLAYER_ENEMY);
                  break;
               case Constants.SUBCATFUNC_BUILDING_TOWER:
                  if(param3 == false)
                  {
                     _loc15_ = MapInitializer.getIds(Constants.SUBCATFUNC_BUILDING_TOWER,MapInitializer.getCurrentEnemyFaction());
                     _loc16_ = Math.floor(Math.random() * _loc15_.length);
                     _loc13_ = int(Constants.ID_BUILDING_TROLL_TOWER_1);
                     _loc8_ = StaticDataLibrary.api.getItem(_loc13_);
                  }
                  _loc10_ = int(Constants.PLAYER_NEUTRAL);
                  break;
               case Constants.SUBCATFUNC_BUILDING_HOUSE:
                  if(param3 == false)
                  {
                     _loc15_ = MapInitializer.getIds(Constants.SUBCATFUNC_BUILDING_HOUSE,MapInitializer.getCurrentEnemyFaction());
                     _loc16_ = Math.floor(Math.random() * _loc15_.length);
                     _loc14_ = int(_loc15_[_loc16_]);
                     _loc8_ = StaticDataLibrary.api.getItem(_loc14_);
                  }
                  _loc10_ = int(Constants.PLAYER_ENEMY);
                  break;
               default:
                  _loc10_ = int(Constants.PLAYER_NEUTRAL);
            }
            _loc11_ = Base.Main.addElement(_loc19_ + param1[_loc4_].yx,_loc8_,false,false,_loc10_);
            if(_loc11_ != null)
            {
               MapInitializer.buyElementNoResources(_loc11_);
            }
            else
            {
               _loc22_ = Base.Main.tileArray[_loc19_ + param1[_loc4_].yx];
               Tracing.Trace("WARNING!: EDIFICIO NO SPAWNEADO");
            }
            _loc4_++;
         }
      }
      
      public static function finalizeQuest(param1:int = 0, param2:int = 0) : Object
      {
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc6_:CustomQuestNew = null;
         var _loc5_:Number = 1;
         if(Config.LESS_REWARD_QUESTS_CHAPTERS)
         {
            _loc5_ = parseFloat(Base.Items.globals.REWARD_QUESTS_CHAPTERS_MULTIPLIER);
            if(_loc5_ < 0)
            {
               _loc5_ = 0;
            }
            if(_loc5_ > 2)
            {
               _loc5_ = 2;
            }
         }
         Base.Main.timestampLastTreasure = Base.Main.lastServerTimestamp + Math.ceil(getTimer() / 1000);
         if(Base.Player.iLevel <= 5)
         {
            _loc3_ = 250;
            _loc4_ = 50;
         }
         else if(Base.Player.iLevel <= 10)
         {
            _loc3_ = 350;
            _loc4_ = 60;
         }
         else if(Base.Player.iLevel <= 15)
         {
            _loc3_ = 450;
            _loc4_ = 70;
         }
         else if(Base.Player.iLevel <= 20)
         {
            _loc3_ = 550;
            _loc4_ = 80;
         }
         else if(Base.Player.iLevel <= 25)
         {
            _loc3_ = 650;
            _loc4_ = 90;
         }
         else if(Base.Player.iLevel > 26)
         {
            _loc3_ = 750;
            _loc4_ = 100;
         }
         _loc3_ = Math.ceil(_loc3_ * _loc5_);
         _loc4_ = Math.ceil(_loc4_ * _loc5_);
         if(!QuestsInMap.HAS_DISPATCHED_QUEST_END)
         {
            Base.Iso.dispatchEvent(new ExtraEvent(IsoEngine.QUEST_IN_MAP_FINISHED,Base.Main.currentQuestId));
         }
         QuestsInMap.HAS_DISPATCHED_QUEST_END = true;
         Base.Player.adjustStatByType(_loc3_,CostType.GOLD,_loc4_);
         Base.Player.adjustStatByType(param1,CostType.FOOD,0);
         Base.Player.adjustStatByType(param2,CostType.STONE,0);
         Base.Main.currentQuestId = (Base.Main.currentQuestId + 1) % Config.NUM_QUESTS;
         Base.Commands.addCommand({
            "cmd":Constants.CMD_COLLECT_TREASURE,
            "args":[_loc3_,_loc4_,Base.Main.currentQuestId,param1,param2,Base.Main.townID]
         });
         Quest.olderQuestSpawned = false;
         Base.Gui.countdownTimerOgres.setTimerOgres();
         Base.PopUp.openPopupTreasure();
         if(Quest.currentQuest != null && Quest.currentQuest is CustomQuestNew)
         {
            _loc6_ = Quest.currentQuest as CustomQuestNew;
            _loc6_.giveRewards();
         }
         return {
            "gold":_loc3_,
            "xp":_loc4_
         };
      }
   }
}

