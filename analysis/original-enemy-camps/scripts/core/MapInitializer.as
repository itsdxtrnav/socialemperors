package core
{
   import GUI.AdminPanel;
   import battle.*;
   import battle.collectiveai.CollectiveIA;
   import battle.collectiveai.HeavySiegeCollectiveAI;
   import com.socialpoint.debug.*;
   import core.isoengine.*;
   import core.statics.*;
   import flash.events.*;
   import flash.geom.Point;
   import flash.net.SharedObject;
   import flash.utils.*;
   import managers.TournamentManager;
   import popups.PopupRewardsGeneric;
   import quest.*;
   
   public class MapInitializer
   {
      
      public static var iActualTileForKillAll:int;
      
      private static var iGoldBefore:int;
      
      private static var iExpBefore:int;
      
      public static var arAvailableAndBorderTiles:Array;
      
      public static var tTimerResources:Timer;
      
      public static var tTimerMenaces:Timer;
      
      public static var dAllBuildings:Dictionary;
      
      public static var NUM_TROLL_CLUSTERS:int = 6;
      
      public static var NUM_TROLL_CLUSTER_MIN:int = 3;
      
      public static var NUM_TROLL_CLUSTER_MAX:int = 5;
      
      public static var NUM_GOLD_CLUSTERS:int = 3;
      
      public static var NUM_GOLD_CLUSTER_MIN:int = 5;
      
      public static var NUM_GOLD_CLUSTER_MAX:int = 7;
      
      public static var NUM_STONE_CLUSTERS:int = 3;
      
      public static var NUM_STONE_CLUSTER_MIN:int = 5;
      
      public static var NUM_STONE_CLUSTER_MAX:int = 7;
      
      public static var NUM_TREE_CLUSTERS:int = 10;
      
      public static var NUM_TREE_CLUSTER_MIN:int = 16;
      
      public static var NUM_TREE_CLUSTER_MAX:int = 20;
      
      public static var NUM_TREE_DISPERSE:int = 100;
      
      public static var NUM_BOAR:int = 7;
      
      public static var NUM_SHEEP:int = 7;
      
      public static var NUM_COW:int = 7;
      
      public static var NUM_HORSE:int = 6;
      
      public static var LEVEL_SPAWN_HORSE:int = 11;
      
      public static var POSX_TROL_TUTORIAL:int = 40;
      
      public static var POSY_TROL_TUTORIAL:int = 40;
      
      public static var POSX_TROL_TUTORIAL2:int = 39;
      
      public static var POSY_TROL_TUTORIAL2:int = 40;
      
      public static var POSX_TROL_TUTORIAL3:int = 30;
      
      public static var POSY_TROL_TUTORIAL3:int = 33;
      
      private static var dispatcher:EventDispatcher = new EventDispatcher();
      
      public static var arAssaultStartTiles:Array = [-2,-3,-4,-6,-10,-11,-15,-16,-20,-22,-23,-24];
      
      public static var arBorderTiles:Array = [-1,-2,-3,-4,-5,-6,-10,-11,-15,-16,-20,-21,-22,-23,-24,-25];
      
      public static var arInnerTiles:Array = [7,8,9,12,13,14,17,18,19];
      
      public static var arAllTiles:Array = [-1,-2,-3,-4,-5,-6,7,8,9,-10,-11,12,13,14,-15,-16,17,18,19,-20,-21,-22,-23,-24,-25];
      
      public static var arEnemyTile:Array = [-3];
      
      public static const EVT_LOADED:String = "game_loaded";
      
      public function MapInitializer()
      {
         super();
      }
      
      public static function Init() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         var _loc7_:int = 0;
         var _loc8_:int = 0;
         var _loc9_:Array = null;
         var _loc10_:Object = null;
         var _loc11_:int = 0;
         var _loc12_:int = 0;
         var _loc13_:int = 0;
         var _loc14_:int = 0;
         var _loc15_:StaticData = null;
         var _loc16_:Object = null;
         var _loc17_:IsoElement = null;
         AdminPanel.close();
         AdminPanel.addCommand("spawnMapQuest",spawnMapQuest);
         AdminPanel.addCommand("cqFirstSpawn",customQuestFirstSpawn);
         AdminPanel.addCommand("brigadaBrutal",brigadaBrutal);
         AdminPanel.addCommand("collectTreasure",collectTreasure);
         if(Base.Main.bModeEditor)
         {
            return;
         }
         HeavySiegeCollectiveAI.heavySiege = null;
         if(Base.Main.gameMode == Constants.GAME_MODE_ASSAULT)
         {
            if(!Base.Main.bModeQuest)
            {
               cleanaAllMapForAssault(Assault.mapRace);
               Assault.assaultInitOpponentLoaded();
            }
            if(!Config.FEATURE_SELECT_STARTING_POINT)
            {
               _loc8_ = Math.round(Math.random() * (arAssaultStartTiles.length - 1));
               _loc1_ = int(arBorderTiles[_loc8_]);
               _loc2_ = (Math.abs(_loc1_) - 1) % 5;
               _loc3_ = Math.floor((Math.abs(_loc1_) - 1) / 5);
               switch(_loc1_)
               {
                  case -2:
                  case -3:
                  case -4:
                     _loc6_ = _loc2_ + Config.EI_TILES_IN_BIGTILE / 2;
                     _loc7_ = _loc3_;
                     break;
                  case -22:
                  case -23:
                  case -24:
                     _loc6_ = _loc2_ + Config.EI_TILES_IN_BIGTILE / 2;
                     _loc7_ = _loc3_ + Config.EI_TILES_IN_BIGTILE - 1;
                     break;
                  case -6:
                  case -11:
                  case -16:
                     _loc6_ = _loc2_;
                     _loc7_ = _loc3_ + Config.EI_TILES_IN_BIGTILE / 2;
                     break;
                  case -10:
                  case -15:
                  case -20:
                     _loc6_ = _loc2_ + Config.EI_TILES_IN_BIGTILE - 1;
                     _loc7_ = _loc3_ + Config.EI_TILES_IN_BIGTILE / 2;
               }
            }
            else
            {
               _loc6_ = Assault.startTX;
               _loc7_ = Assault.startTY;
            }
            if(Base.Main.bModeQuest)
            {
               _loc10_ = Quest.currentQuest.namespace1::getInitTile();
               _loc6_ = int(_loc10_.tx);
               _loc7_ = int(_loc10_.ty);
               spawnAssaultArrayId(Quest.arPlayerUnits,_loc6_,_loc7_);
               centerMapOnTile(_loc6_,_loc7_);
            }
            else
            {
               spawnAssaultArrayId(Assault.arPlayerUnits,_loc6_,_loc7_);
               centerMapOnTile(_loc6_,_loc7_);
            }
         }
         else if(Base.Main.gameMode == Constants.GAME_MODE_SURVIVAL)
         {
            _loc6_ = 50;
            _loc7_ = 50;
            spawnAssaultArrayId(Quest.arPlayerUnits,_loc6_,_loc7_);
            centerMapOnTile(_loc6_,_loc7_);
         }
         else if(Base.Main.gameMode == Constants.GAME_MODE_TOURNAMENT)
         {
            spawnTournament();
         }
         else
         {
            initContainedUnits();
            repatriarAnimalsEnElMeuTerritori();
            if(!Base.Main.tutorialMode)
            {
               initLostObjects();
               checkOneVillager();
            }
            Base.Iso.updateVillagersAbilities();
            _loc11_ = Base.Gui.countdownTimerOgres.setTimerOgres();
            Tracing.Trace("Timer trolls: " + _loc11_ + ", Chest:" + Base.Iso.eTreasureChest);
            if(_loc11_ == 0 && Base.Iso.eTreasureChest == null)
            {
               if(Base.Main.currentQuestProperties == null || !Base.Main.currentQuestProperties.spawned)
               {
                  spawnInit();
               }
               else
               {
                  _loc12_ = Base.Main.currentQuestId;
                  if(MapInitializer.isQuestOutOfRange(_loc12_))
                  {
                     MapInitializer.setCorrectQuest(Base.Main.currentQuestId,true);
                  }
                  else if(_loc12_ != -1 && _loc11_ == 0)
                  {
                     Quest.setMapQuest(_loc12_);
                     Quest.prepareInit();
                  }
               }
            }
            else
            {
               _loc12_ = Base.Main.currentQuestId;
               if(MapInitializer.isQuestOutOfRange(_loc12_))
               {
                  MapInitializer.setCorrectQuest(Base.Main.currentQuestId,true);
               }
               else if(_loc12_ != -1 && _loc11_ == 0)
               {
                  Quest.setMapQuest(_loc12_);
                  Quest.prepareInit();
               }
            }
            dAllBuildings = Base.Main.countAllBuildings();
            regenerateResources();
            spawnInitResources();
            spawnRemainingResources();
            Base.Commands.addCommand({
               "cmd":Constants.CMD_GAME_STATUS,
               "args":["1 After Spawn Unit"]
            });
            attacksInit();
            Base.Commands.addCommand({
               "cmd":Constants.CMD_GAME_STATUS,
               "args":["1 After Attacks Init"]
            });
            if(Base.Main.goldmember && parseInt(Base.Items.globals.SPAWN_MOROCCO_DEALER) == 1 && Base.Player.currentRace == Constants.FACTION_HUMAN)
            {
               spawnMoroccoDealer();
            }
            if(Base.Main.offerBuildings != null && Base.Main.gameMode == Constants.GAME_MODE_NORMAL)
            {
               _loc13_ = 0;
               for each(_loc14_ in Base.Main.offerBuildings)
               {
                  _loc15_ = StaticDataLibrary.api.getItem(_loc14_);
                  _loc16_ = Base.Iso.encontrarZonaProximaLibre(50 + _loc13_,90,_loc15_.width + 2,_loc15_.height + 2,100,-1,-1,false);
                  if(_loc16_ != null && Boolean(_loc16_.encontrado))
                  {
                     _loc17_ = Base.Main.addElement((_loc16_.ty - 1) * Config.EI_MAP_WIDTH + (_loc16_.tx - 1),_loc15_,false,false,Constants.PLAYER_NEUTRAL);
                     _loc17_.PlayerID = Constants.PLAYER_NEUTRAL;
                  }
                  if(_loc13_ > 0)
                  {
                     _loc13_ = -_loc13_;
                  }
                  else
                  {
                     _loc13_ = -_loc13_ + 6;
                  }
               }
            }
            if(Base.Main.addMenVsWomen)
            {
               spawnMenVsWomenAdvertising();
            }
            if(Base.Main.addDragonCity)
            {
               spawnDragonCityAdvertising();
            }
         }
         Base.Iso.bboxPlayers = calcularBBox(Base.Iso.arPlayerUnits);
         Base.Main.bMapInitialized = true;
         dispatcher.dispatchEvent(new Event(EVT_LOADED));
      }
      
      public static function isQuestOutOfRange(param1:int) : Boolean
      {
         var _loc2_:Boolean = false;
         if(Base.Player.currentRace == Constants.FACTION_TROLL)
         {
            _loc2_ = param1 >= 15 || Utils.inArray(param1,[0,3,4,6,7,8]);
         }
         else if(Base.Player.currentRace == Constants.FACTION_HUMAN)
         {
            _loc2_ = Utils.inArray(param1,[9,11]);
         }
         return _loc2_;
      }
      
      public static function setCorrectQuest(param1:int, param2:Boolean = false) : int
      {
         var _loc3_:Boolean = false;
         if(Base.Player.currentRace == Constants.FACTION_TROLL)
         {
            _loc3_ = false;
            if(param1 == 0 || param1 >= 15)
            {
               param1 = 1;
               _loc3_ = true;
            }
            else if(param1 >= 3 && param1 <= 4)
            {
               param1 = 5;
               _loc3_ = true;
            }
            else if(param1 >= 6 && param1 <= 9)
            {
               param1 = 10;
               _loc3_ = true;
            }
            else if(param1 == 11)
            {
               param1 = 12;
               _loc3_ = true;
            }
         }
         else if(Base.Player.currentRace == Constants.FACTION_HUMAN)
         {
            if(param1 == 9)
            {
               param1 = 10;
               _loc3_ = true;
            }
            else if(param1 == 11)
            {
               param1 = 12;
               _loc3_ = true;
            }
         }
         if(_loc3_ && param2)
         {
            Base.Main.currentQuestId = param1;
            Base.Commands.addCommand({
               "cmd":Constants.CMD_COLLECT_TREASURE,
               "args":[0,0,Base.Main.currentQuestId,0,0,Base.Main.townID]
            });
            Quest.olderQuestSpawned = false;
         }
         return param1;
      }
      
      public static function regenerateResources() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:Object = null;
         var _loc4_:int = 0;
         var _loc5_:StaticData = null;
         _loc2_ = 0;
         while(_loc2_ < Config.EI_MAP_HEIGHT)
         {
            _loc1_ = 0;
            while(_loc1_ < Config.EI_MAP_WIDTH)
            {
               _loc3_ = Base.Main.tileArray[_loc1_ + _loc2_ * Config.EI_MAP_WIDTH];
               if(_loc3_ != -1 && _loc3_ != null && _loc3_.building != null && _loc3_.loaded != null)
               {
                  if(_loc3_.building.id == Constants.ID_BUILDING_REGEN_GOLD)
                  {
                     Tracing.Trace("Regen gold. CollectedAt: " + _loc3_.loaded.collected_at + ", Activation: " + _loc3_.loaded.activation);
                     if(_loc3_.loaded.collected_at >= _loc3_.loaded.activation)
                     {
                        Base.Commands.addCommand({
                           "cmd":Constants.CMD_SELL,
                           "args":[_loc3_.tx,_loc3_.ty,_loc3_.building.id,Base.Main.townID,0,Constants.SELL_REASON_REGEN]
                        });
                        _loc3_.mc.onDisappeared();
                        _loc4_ = Constants.ID_BUILDING_GOLD_1 + Math.floor(Math.random() * 4);
                        _loc5_ = StaticDataLibrary.api.getItem(_loc4_);
                        Base.Main.addElement(_loc3_.tx + _loc3_.ty * Config.EI_MAP_WIDTH,_loc5_,false,false,Constants.PLAYER_NEUTRAL);
                        Base.Commands.addCommand({
                           "cmd":Constants.CMD_BUY,
                           "args":[_loc4_,_loc3_.tx,_loc3_.ty,1,Base.Main.townID,0,1,_loc3_.building.type]
                        });
                     }
                  }
                  else if(_loc3_.building.id == Constants.ID_BUILDING_REGEN_STONE)
                  {
                     Tracing.Trace("Regen stone. CollectedAt: " + _loc3_.loaded.collected_at + ", Activation: " + _loc3_.loaded.activation);
                     if(_loc3_.loaded.collected_at >= _loc3_.loaded.activation)
                     {
                        Base.Commands.addCommand({
                           "cmd":Constants.CMD_SELL,
                           "args":[_loc3_.tx,_loc3_.ty,_loc3_.building.id,Base.Main.townID,0,Constants.SELL_REASON_REGEN]
                        });
                        _loc3_.mc.onDisappeared();
                        _loc4_ = Constants.ID_BUILDING_STONE_1 + Math.floor(Math.random() * 4);
                        _loc5_ = StaticDataLibrary.api.getItem(_loc4_);
                        Base.Main.addElement(_loc3_.tx + _loc3_.ty * Config.EI_MAP_WIDTH,_loc5_,false,false,Constants.PLAYER_NEUTRAL);
                        Base.Commands.addCommand({
                           "cmd":Constants.CMD_BUY,
                           "args":[_loc4_,_loc3_.tx,_loc3_.ty,1,Base.Main.townID,0,1,_loc3_.building.type]
                        });
                     }
                  }
               }
               _loc1_++;
            }
            _loc2_++;
         }
      }
      
      public static function initContainedUnits() : void
      {
         var _loc1_:Object = null;
         for each(_loc1_ in Base.Main.buildingArray)
         {
            if(_loc1_.mc != null && _loc1_.mc is IsoBuilding)
            {
               IsoBuilding(_loc1_.mc).initContainedUnits();
            }
         }
         Base.Main.initedContainedUnits = true;
      }
      
      public static function initLostObjects() : void
      {
         MapInitializer.SpawnSubcatFunc(Constants.SUBCATFUNC_LOST,arAllTiles,3,Constants.PLAYER_NEUTRAL,false);
      }
      
      public static function spawnRemainingIdleTrolls() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         _loc1_ = Base.Iso.countTrolls();
         if(Base.Player.currentRace == "h")
         {
            _loc5_ = MapInitializer.NUM_TROLL_CLUSTER_MIN;
            _loc6_ = MapInitializer.NUM_TROLL_CLUSTER_MAX;
         }
         else
         {
            _loc5_ = MapInitializer.NUM_TROLL_CLUSTER_MIN * 2;
            _loc6_ = MapInitializer.NUM_TROLL_CLUSTER_MAX * 2;
         }
         _loc2_ = Math.max(NUM_TROLL_CLUSTERS - Math.floor(_loc1_ / ((_loc5_ + _loc6_) / 2)),0);
         MapInitializer.SpawnSubcatFuncCluster(getEnemyIds(),arBorderTiles,_loc2_,_loc5_,_loc6_,Constants.PLAYER_ENEMY,true);
      }
      
      public static function spawnMoroccoDealer() : void
      {
         var _loc1_:StaticData = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_MOROCCO_DEALER);
         var _loc2_:Object = Base.Iso.encontrarZonaProximaLibre(40,10,2,2,100,-1,-1,false);
         var _loc3_:int = _loc2_.ty * Config.EI_MAP_WIDTH + _loc2_.tx;
         var _loc4_:IsoBuilding = IsoBuilding(Base.Main.addElement(_loc3_,_loc1_,false,false,Constants.PLAYER_NEUTRAL));
      }
      
      public static function spawnMenVsWomenAdvertising() : void
      {
         var _loc1_:StaticData = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_MENVSWOMEN);
         var _loc2_:Object = Base.Iso.encontrarZonaProximaLibre(98,45,7,7,100,-1,-1,false);
         var _loc3_:int = _loc2_.ty * Config.EI_MAP_WIDTH + _loc2_.tx;
         var _loc4_:IsoBuilding = IsoBuilding(Base.Main.addElement(_loc3_,_loc1_,false,false,Constants.PLAYER_NEUTRAL));
      }
      
      public static function spawnDragonCityAdvertising() : void
      {
         var _loc1_:StaticData = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_DRAGONCITY);
         var _loc2_:Object = Base.Iso.encontrarZonaProximaLibre(98,65,7,7,100,-1,-1,false);
         var _loc3_:int = _loc2_.ty * Config.EI_MAP_WIDTH + _loc2_.tx;
         var _loc4_:IsoBuilding = IsoBuilding(Base.Main.addElement(_loc3_,_loc1_,false,false,Constants.PLAYER_NEUTRAL));
      }
      
      public static function spawnDragonNest() : void
      {
         var _loc3_:IsoBuilding = null;
         var _loc4_:int = 0;
         var _loc1_:StaticData = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_DRAGON_NEST);
         var _loc2_:Object = Base.Iso.encontrarZonaProximaLibre(50,60,4,4,100);
         if(_loc2_.encontrado)
         {
            _loc3_ = IsoBuilding(Base.Main.addElement(_loc2_.yx,_loc1_));
            MapInitializer.buyElementNoResources(_loc3_);
            _loc4_ = parseInt(Base.Player.privateState.iphoneTutorialCompleted);
            if(_loc4_ < 100)
            {
               _loc4_ = 0;
               while(_loc4_ < 7)
               {
                  Base.Commands.addCommand({
                     "cmd":Constants.CMD_NEXT_DRAGON_STEP,
                     "args":["0"]
                  },true);
                  _loc4_++;
               }
               Base.Player.stepNumber = 7;
            }
         }
      }
      
      public static function spawnIdlePumpkin() : void
      {
         var _loc1_:int = 0;
         var _loc2_:Array = null;
         var _loc3_:IsoUnit = null;
         _loc1_ = Base.Iso.countPumpkins();
         if(Base.Player.iLevel >= 25 && _loc1_ < 1)
         {
            _loc2_ = MapInitializer.SpawnSubcatFuncCluster([Constants.ID_UNIT_HW_PUMPKIN_MONSTER_EVIL],arBorderTiles,1,1,1,Constants.PLAYER_ENEMY,true);
            for each(_loc3_ in _loc2_)
            {
            }
         }
      }
      
      public static function spawnInitResources() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         arAvailableAndBorderTiles = new Array();
         for each(var _loc8_ in arBorderTiles)
         {
            _loc4_ = _loc8_;
            _loc8_;
            arAvailableAndBorderTiles.push(_loc4_);
         }
         for each(_loc8_ in Base.Main.availableGrid)
         {
            _loc4_ = _loc8_;
            _loc8_;
            arAvailableAndBorderTiles.push(_loc4_);
         }
         _loc1_ = (dAllBuildings[Constants.ID_BUILDING_GOLD_1] != null ? dAllBuildings[Constants.ID_BUILDING_GOLD_1] : 0) + (dAllBuildings[Constants.ID_BUILDING_GOLD_2] != null ? dAllBuildings[Constants.ID_BUILDING_GOLD_2] : 0) + (dAllBuildings[Constants.ID_BUILDING_GOLD_3] != null ? dAllBuildings[Constants.ID_BUILDING_GOLD_3] : 0) + (dAllBuildings[Constants.ID_BUILDING_REGEN_GOLD] != null ? dAllBuildings[Constants.ID_BUILDING_REGEN_GOLD] : 0);
         _loc2_ = Math.max(NUM_GOLD_CLUSTERS - Math.floor(_loc1_ / ((MapInitializer.NUM_GOLD_CLUSTER_MIN + MapInitializer.NUM_GOLD_CLUSTER_MAX) / 2)),0);
         MapInitializer.SpawnSubcatFuncCluster(getIds(Constants.SUBCATFUNC_RESOURCE_GOLD),arAvailableAndBorderTiles,_loc2_,MapInitializer.NUM_GOLD_CLUSTER_MIN,MapInitializer.NUM_GOLD_CLUSTER_MAX,Constants.PLAYER_NEUTRAL,true);
         _loc1_ = (dAllBuildings[Constants.ID_BUILDING_STONE_1] != null ? dAllBuildings[Constants.ID_BUILDING_STONE_1] : 0) + (dAllBuildings[Constants.ID_BUILDING_STONE_2] != null ? dAllBuildings[Constants.ID_BUILDING_STONE_2] : 0) + (dAllBuildings[Constants.ID_BUILDING_STONE_3] != null ? dAllBuildings[Constants.ID_BUILDING_STONE_3] : 0) + (dAllBuildings[Constants.ID_BUILDING_REGEN_STONE] != null ? dAllBuildings[Constants.ID_BUILDING_REGEN_STONE] : 0);
         _loc2_ = Math.max(MapInitializer.NUM_STONE_CLUSTERS - Math.floor(_loc1_ / ((MapInitializer.NUM_STONE_CLUSTER_MIN + MapInitializer.NUM_STONE_CLUSTER_MAX) / 2)),0);
         MapInitializer.SpawnSubcatFuncCluster(getIds(Constants.SUBCATFUNC_RESOURCE_STONE),arAvailableAndBorderTiles,_loc2_,MapInitializer.NUM_STONE_CLUSTER_MIN,MapInitializer.NUM_STONE_CLUSTER_MAX,Constants.PLAYER_NEUTRAL,true);
      }
      
      public static function spawnRemainingResources(param1:TimerEvent = null) : void
      {
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         arAvailableAndBorderTiles = new Array();
         for each(var _loc8_ in arBorderTiles)
         {
            _loc5_ = _loc8_;
            _loc8_;
            arAvailableAndBorderTiles.push(_loc5_);
         }
         for each(_loc8_ in Base.Main.availableGrid)
         {
            _loc5_ = _loc8_;
            _loc8_;
            arAvailableAndBorderTiles.push(_loc5_);
         }
         _loc2_ = (dAllBuildings[Constants.ID_BUILDING_TREE_1] != null ? dAllBuildings[Constants.ID_BUILDING_TREE_1] : 0) + (dAllBuildings[Constants.ID_BUILDING_TREE_2] != null ? dAllBuildings[Constants.ID_BUILDING_TREE_2] : 0) + (dAllBuildings[Constants.ID_BUILDING_TREE_3] != null ? dAllBuildings[Constants.ID_BUILDING_TREE_3] : 0);
         _loc3_ = Math.max(MapInitializer.NUM_TREE_CLUSTERS - Math.floor(_loc2_ / ((MapInitializer.NUM_TREE_CLUSTER_MIN + MapInitializer.NUM_TREE_CLUSTER_MAX) / 2)),0);
         MapInitializer.SpawnSubcatFuncCluster(getIds(Constants.SUBCATFUNC_RESOURCE_TREE),arAvailableAndBorderTiles,_loc3_,MapInitializer.NUM_TREE_CLUSTER_MIN,MapInitializer.NUM_TREE_CLUSTER_MAX,Constants.PLAYER_NEUTRAL,true);
         _loc4_ = Math.max(MapInitializer.NUM_TREE_DISPERSE - _loc2_,0);
         MapInitializer.SpawnSubcatFunc(Constants.SUBCATFUNC_RESOURCE_TREE,arAvailableAndBorderTiles,_loc4_,Constants.PLAYER_NEUTRAL,true);
         if(Base.Player.currentRace == Constants.FACTION_HUMAN)
         {
            _loc2_ = dAllBuildings[Constants.ID_UNIT_SHEEP_WHITE] != null ? int(dAllBuildings[Constants.ID_UNIT_SHEEP_WHITE]) : 0;
            _loc4_ = Math.max(MapInitializer.NUM_SHEEP - _loc2_,0);
            spawnAnimals(Constants.SUBCATFUNC_UNIT_SHEEP,_loc4_);
            _loc2_ = dAllBuildings[Constants.ID_UNIT_COW_WHITE] != null ? int(dAllBuildings[Constants.ID_UNIT_COW_WHITE]) : 0;
            _loc4_ = Math.max(MapInitializer.NUM_COW - _loc2_,0);
            spawnAnimals(Constants.SUBCATFUNC_UNIT_COW,_loc4_);
            if(Base.Player.iLevel >= LEVEL_SPAWN_HORSE)
            {
               _loc2_ = dAllBuildings[Constants.ID_UNIT_HORSE] != null ? int(dAllBuildings[Constants.ID_UNIT_HORSE]) : 0;
               _loc4_ = Math.max(MapInitializer.NUM_HORSE - _loc2_,0);
               spawnAnimals(Constants.SUBCATFUNC_UNIT_HORSE,_loc4_);
            }
         }
         else if(Base.Player.currentRace == Constants.FACTION_TROLL)
         {
            _loc2_ = dAllBuildings[Constants.ID_UNIT_BOAR] != null ? int(dAllBuildings[Constants.ID_UNIT_BOAR]) : 0;
            _loc4_ = Math.max(MapInitializer.NUM_BOAR - _loc2_,0);
            spawnAnimals(Constants.SUBCATFUNC_UNIT_BOAR,_loc4_);
         }
      }
      
      private static function spawnAnimals(param1:int, param2:int) : void
      {
         var iElementsQueVoyAAnyadir:int = 0;
         var oAnimals:Object = null;
         var _subcatFunc:int = param1;
         var _iElementsRemaining:int = param2;
         try
         {
            if(_iElementsRemaining <= 0)
            {
               return;
            }
            oAnimals = Base.Player.privateState.arrayAnimals;
            if(oAnimals[_subcatFunc] == null)
            {
               oAnimals[_subcatFunc] = 0;
            }
            if(oAnimals[_subcatFunc] < Base.Items.globals.ANIMALS_PER_DAY)
            {
               iElementsQueVoyAAnyadir = Math.min(_iElementsRemaining,Base.Items.globals.ANIMALS_PER_DAY - oAnimals[_subcatFunc]);
               if(iElementsQueVoyAAnyadir > 0)
               {
                  MapInitializer.SpawnSubcatFunc(_subcatFunc,arAvailableAndBorderTiles,iElementsQueVoyAAnyadir,Constants.PLAYER_NEUTRAL,true);
                  Base.Commands.addCommand({
                     "cmd":Constants.CMD_ADMIN_ADD_ANIMAL,
                     "args":[_subcatFunc,iElementsQueVoyAAnyadir]
                  },true);
                  oAnimals[_subcatFunc] = oAnimals[_subcatFunc] + iElementsQueVoyAAnyadir;
               }
            }
         }
         catch(e:Error)
         {
         }
      }
      
      public static function spawnRemainingMenaces(param1:TimerEvent = null, param2:int = 3) : void
      {
         var _loc3_:Array = null;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         var _loc7_:int = 0;
         var _loc8_:int = 0;
         var _loc9_:Object = null;
         var _loc10_:int = 0;
         var _loc11_:Array = null;
         var _loc12_:IsoElement = null;
         var _loc13_:int = 0;
         var _loc14_:Number = Math.floor(Math.random() * Config.EI_MAP_WIDTH);
         var _loc15_:Number = Math.floor(Math.random() * 4);
         switch(_loc15_)
         {
            case 0:
               _loc6_ = 0;
               _loc7_ = _loc14_;
               break;
            case 1:
               _loc6_ = Config.EI_MAP_WIDTH - 1;
               _loc7_ = _loc14_;
               break;
            case 2:
               _loc6_ = _loc14_;
               _loc7_ = 0;
               break;
            case 3:
               _loc6_ = _loc14_;
               _loc7_ = Config.EI_MAP_HEIGHT - 1;
         }
         if(Base.Player.currentRace == "h")
         {
            _loc5_ = Math.max(Math.ceil(Base.Player.iLevel / 4),1);
         }
         else
         {
            _loc5_ = Math.max(Math.ceil(Base.Player.iLevel / 2),1);
         }
         _loc3_ = new Array();
         _loc11_ = getEnemyIds();
         _loc8_ = 0;
         while(_loc8_ < _loc5_)
         {
            _loc9_ = Base.Iso.encontrarTileProximaLibre(_loc6_,_loc7_,true);
            _loc10_ = Math.round(Math.random() * (_loc11_.length - 1));
            _loc13_ = int(_loc11_[_loc10_]);
            _loc12_ = MapInitializer.SpawnIdXY(_loc13_,_loc9_.tx,_loc9_.ty,Constants.PLAYER_ENEMY,false);
            if(_loc12_ != null && _loc12_ is IsoUnit)
            {
               _loc3_.push(_loc12_);
            }
            _loc8_++;
         }
         new CollectiveIA(_loc3_,Constants.COLLECTIVEIA_STATE_BANDITS_ASSAULT,_loc6_,_loc7_,param2);
      }
      
      public static function spawnAssaultArrayId(param1:Array, param2:int, param3:int) : void
      {
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:Object = null;
         var _loc7_:int = 0;
         var _loc8_:IsoElement = null;
         var _loc9_:int = 0;
         _loc5_ = int(param1.length);
         _loc4_ = 0;
         while(_loc4_ < _loc5_)
         {
            _loc7_ = int(param1[_loc4_][0]);
            _loc9_ = 0;
            while(_loc9_ < param1[_loc4_][Assault.FIELD_INIT])
            {
               _loc6_ = Base.Iso.encontrarTileProximaLibre(param2,param3,true);
               _loc8_ = MapInitializer.SpawnIdXY(_loc7_,_loc6_.tx,_loc6_.ty,Constants.PLAYER_SELF,false);
               _loc9_++;
            }
            _loc4_++;
         }
      }
      
      public static function SpawnSubcatFuncCluster(param1:Array, param2:Array, param3:int, param4:int, param5:int, param6:int, param7:Boolean = false) : Array
      {
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         var _loc11_:int = 0;
         var _loc12_:int = 0;
         var _loc13_:int = 0;
         var _loc14_:int = 0;
         var _loc15_:int = 0;
         var _loc16_:int = 0;
         var _loc17_:int = 0;
         var _loc18_:int = 0;
         var _loc19_:int = 0;
         var _loc20_:Object = null;
         var _loc21_:int = 0;
         var _loc22_:IsoElement = null;
         var _loc8_:Array = new Array();
         if(param3 == 0)
         {
            return _loc8_;
         }
         _loc21_ = param4 + Math.floor(Math.random() * (param5 - param4));
         if(param1 != null)
         {
            _loc12_ = 0;
            while(_loc12_ < param3)
            {
               _loc10_ = Math.round(Math.random() * (param2.length - 1));
               _loc13_ = int(param2[_loc10_]);
               _loc14_ = (Math.abs(_loc13_) - 1) % 5;
               _loc15_ = Math.floor((Math.abs(_loc13_) - 1) / 5);
               _loc16_ = Math.round(Math.random() * (Config.EI_TILES_IN_BIGTILE - 1));
               _loc17_ = Math.round(Math.random() * (Config.EI_TILES_IN_BIGTILE - 1));
               _loc18_ = _loc14_ * Config.EI_TILES_IN_BIGTILE + _loc16_;
               _loc19_ = _loc15_ * Config.EI_TILES_IN_BIGTILE + _loc17_;
               _loc11_ = 0;
               while(_loc11_ < _loc21_)
               {
                  _loc20_ = Base.Iso.encontrarTileProximaLibre(_loc18_,_loc19_,true);
                  _loc10_ = Math.round(Math.random() * (param1.length - 1));
                  _loc9_ = int(param1[_loc10_]);
                  _loc22_ = MapInitializer.SpawnIdXY(_loc9_,_loc20_.tx,_loc20_.ty,param6,param7);
                  if(_loc22_ != null)
                  {
                     _loc8_.push(_loc22_);
                  }
                  _loc11_++;
               }
               _loc12_++;
            }
         }
         return _loc8_;
      }
      
      public static function SpawnSubcatFunc(param1:int, param2:Array, param3:int, param4:int, param5:Boolean = false) : Array
      {
         var _loc8_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         var _loc11_:IsoElement = null;
         var _loc6_:Array = new Array();
         var _loc7_:Array = null;
         if(param3 == 0)
         {
            return _loc6_;
         }
         _loc7_ = getIds(param1);
         if(_loc7_ != null)
         {
            _loc10_ = 0;
            while(_loc10_ < param3)
            {
               _loc9_ = Math.round(Math.random() * (_loc7_.length - 1));
               _loc8_ = int(_loc7_[_loc9_]);
               _loc11_ = MapInitializer.SpawnId(_loc8_,param2,param4,param5);
               if(_loc11_ != null)
               {
                  _loc6_.push(_loc11_);
               }
               else
               {
                  _loc11_ = _loc11_;
               }
               _loc10_++;
            }
         }
         return _loc6_;
      }
      
      public static function getEnemyIds() : Array
      {
         var _loc1_:Array = null;
         _loc1_ = new Array();
         if(Base.Player.currentRace == Constants.FACTION_HUMAN)
         {
            _loc1_.push(Constants.ID_UNIT_TROLL_1);
            if(Base.Player.iLevel >= 4)
            {
               _loc1_.push(Constants.ID_UNIT_TROLL_2);
            }
            if(Base.Player.iLevel >= 8)
            {
               _loc1_.push(Constants.ID_UNIT_TROLL_3);
            }
            if(Base.Player.iLevel >= 12)
            {
               _loc1_.push(Constants.ID_UNIT_TROLL_6);
            }
            if(Base.Player.iLevel >= 16)
            {
               _loc1_.push(Constants.ID_UNIT_TROLL_7);
            }
            if(Base.Player.iLevel >= 20)
            {
               _loc1_.push(Constants.ID_UNIT_TROLL_4);
               _loc1_.push(Constants.ID_UNIT_TROLL_5);
            }
            if(Base.Player.iLevel >= 24)
            {
            }
            if(Base.Player.iLevel >= 26)
            {
               _loc1_.push(Constants.ID_UNIT_TROLL_8);
            }
            if(Base.Player.iLevel >= 28)
            {
               _loc1_.push(Constants.ID_UNIT_TROLL_RHINORIDER);
            }
            if(Base.Player.iLevel >= 30)
            {
               _loc1_.push(Constants.ID_UNIT_TROLL_HEALER);
            }
         }
         else
         {
            _loc1_.push(Constants.ID_UNIT_FOOTMAN_1);
            _loc1_.push(Constants.ID_UNIT_ARCHER_1);
            _loc1_.push(Constants.ID_UNIT_MOUNTED_1);
            if(Base.Player.iLevel >= 6)
            {
               _loc1_.push(Constants.ID_UNIT_FOOTMAN_2);
               _loc1_.push(Constants.ID_UNIT_ARCHER_2);
               _loc1_.push(Constants.ID_UNIT_MOUNTED_2);
            }
            if(Base.Player.iLevel >= 12)
            {
               _loc1_.push(Constants.ID_UNIT_FOOTMAN_3);
               _loc1_.push(Constants.ID_UNIT_ARCHER_3);
               _loc1_.push(Constants.ID_UNIT_MOUNTED_3);
            }
            if(Base.Player.iLevel >= 18)
            {
               _loc1_.push(Constants.ID_UNIT_FOOTMAN_4);
               _loc1_.push(Constants.ID_UNIT_ARCHER_4);
               _loc1_.push(Constants.ID_UNIT_MOUNTED_4);
            }
            if(Base.Player.iLevel >= 24)
            {
            }
            if(Base.Player.iLevel >= 30)
            {
               _loc1_.push(Constants.ID_UNIT_CLERIC_HEALER);
               _loc1_.push(Constants.ID_UNIT_CLERIC_MONK);
            }
         }
         return _loc1_;
      }
      
      public static function getIds(param1:int, param2:String = "h") : Array
      {
         var _loc3_:Array = null;
         switch(param1)
         {
            case Constants.SUBCATFUNC_RESOURCE_TREE:
               _loc3_ = [Constants.ID_BUILDING_TREE_1,Constants.ID_BUILDING_TREE_2,Constants.ID_BUILDING_TREE_3];
               break;
            case Constants.SUBCATFUNC_RESOURCE_STONE:
               _loc3_ = [Constants.ID_BUILDING_STONE_1,Constants.ID_BUILDING_STONE_2,Constants.ID_BUILDING_STONE_3,Constants.ID_BUILDING_STONE_4];
               break;
            case Constants.SUBCATFUNC_RESOURCE_GOLD:
               _loc3_ = [Constants.ID_BUILDING_GOLD_1,Constants.ID_BUILDING_GOLD_2,Constants.ID_BUILDING_GOLD_3,Constants.ID_BUILDING_GOLD_4];
               break;
            case Constants.SUBCATFUNC_UNIT_SHEEP:
               _loc3_ = [Constants.ID_UNIT_SHEEP_WHITE];
               break;
            case Constants.SUBCATFUNC_UNIT_COW:
               _loc3_ = [Constants.ID_UNIT_COW_WHITE];
               break;
            case Constants.SUBCATFUNC_UNIT_HORSE:
               _loc3_ = [Constants.ID_UNIT_HORSE];
               break;
            case Constants.SUBCATFUNC_UNIT_BOAR:
               _loc3_ = [Constants.ID_UNIT_BOAR];
               break;
            case Constants.SUBCATFUNC_LOST:
               _loc3_ = [Constants.ID_BUILDING_LOST_COW,Constants.ID_BUILDING_LOST_SHEEP,Constants.ID_BUILDING_LOST_KNIGHT,Constants.ID_BUILDING_LOST_ARTIFACT,Constants.ID_BUILDING_LOST_CRATE,Constants.ID_BUILDING_LOST_BARREL,Constants.ID_BUILDING_LOST_TROLL,Constants.ID_BUILDING_LOST_OBJECT];
         }
         if(param2 == Constants.FACTION_HUMAN)
         {
            switch(param1)
            {
               case Constants.SUBCATFUNC_UNIT_PEASANT:
                  _loc3_ = [Constants.ID_UNIT_PEASANT_MALE,Constants.ID_UNIT_PEASANT_FEMALE];
                  break;
               case Constants.SUBCATFUNC_BUILDING_TOWER:
                  _loc3_ = new Array();
                  if(Base.Player.iLevel > 25)
                  {
                     _loc3_.push(Constants.ID_BUILDING_TOWER_4);
                  }
                  else if(Base.Player.iLevel > 16)
                  {
                     _loc3_.push(Constants.ID_BUILDING_TOWER_3);
                  }
                  else if(Base.Player.iLevel > 10)
                  {
                     _loc3_.push(Constants.ID_BUILDING_TOWER_2);
                  }
                  else
                  {
                     _loc3_.push(Constants.ID_BUILDING_TOWER_1);
                  }
                  break;
               case Constants.SUBCATFUNC_BUILDING_HOUSE:
                  _loc3_ = [Constants.ID_BUILDING_HOUSE_1,Constants.ID_BUILDING_HOUSE_2,Constants.ID_BUILDING_HOUSE_3,Constants.ID_BUILDING_HOUSE_4];
                  break;
               case Constants.SUBCATFUNC_BUILDING_WALL:
                  _loc3_ = new Array();
                  if(Base.Player.iLevel > 25)
                  {
                     _loc3_.push(Constants.ID_BUILDING_WALL_4);
                  }
                  else if(Base.Player.iLevel > 16)
                  {
                     _loc3_.push(Constants.ID_BUILDING_WALL_3);
                  }
                  else if(Base.Player.iLevel > 10)
                  {
                     _loc3_.push(Constants.ID_BUILDING_WALL_2);
                  }
                  else
                  {
                     _loc3_.push(Constants.ID_BUILDING_WALL_1);
                  }
            }
         }
         else if(param2 == Constants.FACTION_TROLL)
         {
            switch(param1)
            {
               case Constants.SUBCATFUNC_UNIT_PEASANT:
                  _loc3_ = [Constants.ID_UNIT_TROLL_PEASANT_MALE,Constants.ID_UNIT_TROLL_PEASANT_FEMALE];
                  break;
               case Constants.SUBCATFUNC_BUILDING_TOWER:
                  _loc3_ = new Array();
                  if(Base.Player.iLevel > 16)
                  {
                     _loc3_.push(Constants.ID_BUILDING_TROLL_TOWER_3);
                  }
                  else if(Base.Player.iLevel > 10)
                  {
                     _loc3_.push(Constants.ID_BUILDING_TROLL_TOWER_2);
                  }
                  else
                  {
                     _loc3_.push(Constants.ID_BUILDING_TROLL_TOWER_1);
                  }
                  break;
               case Constants.SUBCATFUNC_BUILDING_HOUSE:
                  _loc3_ = [Constants.ID_BUILDING_TROLL_HOUSE_1,Constants.ID_BUILDING_TROLL_HOUSE_2,Constants.ID_BUILDING_TROLL_HOUSE_3];
                  break;
               case Constants.SUBCATFUNC_BUILDING_WALL:
                  _loc3_ = new Array();
                  if(Base.Player.iLevel > 16)
                  {
                     _loc3_.push(Constants.ID_BUILDING_TROLL_WALL_3);
                  }
                  else if(Base.Player.iLevel > 10)
                  {
                     _loc3_.push(Constants.ID_BUILDING_TROLL_WALL_2);
                  }
                  else
                  {
                     _loc3_.push(Constants.ID_BUILDING_TROLL_WALL_1);
                  }
            }
         }
         return _loc3_;
      }
      
      public static function SpawnId(param1:int, param2:Array, param3:int = 1, param4:Boolean = false) : IsoElement
      {
         var _loc5_:StaticData = null;
         var _loc6_:Object = null;
         var _loc7_:IsoElement = null;
         var _loc8_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         var _loc11_:int = 0;
         var _loc12_:int = 0;
         var _loc13_:int = 0;
         var _loc14_:int = 0;
         var _loc15_:int = 0;
         var _loc16_:int = 0;
         var _loc17_:Object = null;
         _loc5_ = StaticDataLibrary.api.getItem(param1);
         _loc8_ = Math.round(Math.random() * (param2.length - 1));
         _loc10_ = int(param2[_loc8_]);
         _loc11_ = (Math.abs(_loc10_) - 1) % 5;
         _loc12_ = Math.floor((Math.abs(_loc10_) - 1) / 5);
         _loc13_ = Math.round(Math.random() * (Config.EI_TILES_IN_BIGTILE - 1));
         _loc14_ = Math.round(Math.random() * (Config.EI_TILES_IN_BIGTILE - 1));
         _loc15_ = _loc11_ * Config.EI_TILES_IN_BIGTILE + _loc13_;
         _loc16_ = _loc12_ * Config.EI_TILES_IN_BIGTILE + _loc14_;
         _loc17_ = Base.Iso.encontrarTileProximaLibreRandom(_loc15_,_loc16_);
         _loc9_ = _loc17_.ty * Config.EI_MAP_WIDTH + _loc17_.tx;
         _loc7_ = Base.Main.addElement(_loc9_,_loc5_,param4,false,param3);
         if(_loc7_ != null)
         {
            if(param4)
            {
               buyElementNoResources(_loc7_);
            }
            else
            {
               _loc7_.inServer = false;
            }
         }
         return _loc7_;
      }
      
      public static function SpawnIdXY(param1:int, param2:int, param3:int, param4:int = 1, param5:Boolean = false) : IsoElement
      {
         var _loc6_:StaticData = null;
         var _loc7_:Object = null;
         var _loc8_:IsoElement = null;
         var _loc9_:int = 0;
         var _loc10_:Boolean = false;
         _loc6_ = StaticDataLibrary.api.getItem(param1);
         _loc8_ = Base.Main.addElement(param3 * Config.EI_MAP_WIDTH + param2,_loc6_,param5,false,param4);
         if(_loc8_ != null)
         {
            if(param5)
            {
               buyElementNoResources(_loc8_);
            }
            else
            {
               _loc8_.inServer = false;
            }
         }
         return _loc8_;
      }
      
      public static function killAllSelectedUnits() : void
      {
         var _loc1_:IsoFightingElement = null;
         var _loc2_:* = int(Base.Gui.recuadroInfo.vSelectedElements.length - 1);
         while(_loc2_ >= 0)
         {
            if(Base.Gui.recuadroInfo.vSelectedElements[_loc2_] is IsoFightingElement)
            {
               _loc1_ = IsoFightingElement(Base.Gui.recuadroInfo.vSelectedElements[_loc2_]);
               if(_loc1_ is IsoUnit)
               {
                  if(!IsoUnit(_loc1_).canDie)
                  {
                     IsoUnit(_loc1_).canDie = true;
                  }
                  _loc1_.kill(null);
               }
               else
               {
                  Quest.elementKilled(_loc1_);
                  if(Base.Main.gameMode == Constants.GAME_MODE_ASSAULT)
                  {
                     if(!Base.Main.bModeQuest)
                     {
                        Assault.killed(_loc1_);
                     }
                  }
                  MapInitializer.removeFromMapNoResources(_loc1_,Constants.SELL_REASON_DEBUG);
               }
            }
            _loc2_--;
         }
      }
      
      public static function substractPercentageOfHealthOfSelectedUnits(param1:Number) : void
      {
         var _loc2_:IsoFightingElement = null;
         var _loc3_:* = int(Base.Gui.recuadroInfo.vSelectedElements.length - 1);
         while(_loc3_ >= 0)
         {
            if(Base.Gui.recuadroInfo.vSelectedElements[_loc3_] is IsoFightingElement)
            {
               _loc2_ = IsoFightingElement(Base.Gui.recuadroInfo.vSelectedElements[_loc3_]);
               _loc2_.iHealth = _loc2_.iHealth * param1;
               _loc2_.updateVida();
            }
            _loc3_--;
         }
      }
      
      public static function killAllEnemies() : void
      {
         var _loc1_:IsoFightingElement = null;
         var _loc2_:Number = NaN;
         var _loc3_:Array = null;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         _loc3_ = Base.Iso.arEnemyIsoFightingElements;
         _loc5_ = int(_loc3_.length);
         _loc4_ = 0;
         while(_loc4_ < _loc5_)
         {
            _loc1_ = _loc3_[0];
            if((_loc1_.buildingReference.tx != POSX_TROL_TUTORIAL || _loc1_.buildingReference.ty != POSY_TROL_TUTORIAL) && (_loc1_.buildingReference.tx != POSX_TROL_TUTORIAL2 || _loc1_.buildingReference.ty != POSY_TROL_TUTORIAL2) && (_loc1_.buildingReference.tx != POSX_TROL_TUTORIAL3 || _loc1_.buildingReference.ty != POSY_TROL_TUTORIAL3))
            {
               Quest.elementKilled(_loc1_);
               if(Base.Main.gameMode == Constants.GAME_MODE_ASSAULT)
               {
                  if(!Base.Main.bModeQuest)
                  {
                     Assault.killed(_loc1_);
                  }
               }
               removeFromMapNoResources(_loc1_,Constants.SELL_REASON_DEBUG);
            }
            _loc4_++;
         }
      }
      
      public static function killAllBuildings() : void
      {
         var _loc2_:Timer = null;
         var _loc3_:TimerEvent = null;
         var _loc1_:int = 0;
         MapInitializer.iGoldBefore = Base.Player.iGold;
         var _loc4_:int;
         MapInitializer.iExpBefore = _loc4_ = Base.Player.iExperience;
         _loc4_;
         iActualTileForKillAll = 0;
         _loc2_ = new Timer(500);
         _loc2_.addEventListener(TimerEvent.TIMER,MapInitializer.killPerParts);
         _loc2_.start();
      }
      
      private static function killPerParts(param1:TimerEvent) : void
      {
         var _loc2_:IsoFightingElement = null;
         var _loc4_:Number = NaN;
         var _loc5_:Array = null;
         var _loc6_:int = 0;
         var _loc7_:int = 0;
         var _loc3_:IsoFightingElement = null;
         var _loc8_:int = iActualTileForKillAll + 100;
         var _loc9_:* = 0;
         _loc5_ = Base.Main.buildingArray;
         _loc7_ = int(_loc5_.length);
         _loc6_ = 0;
         while(_loc6_ < _loc7_ && _loc9_ < 100)
         {
            if(_loc5_[_loc6_] != null && _loc5_[_loc6_].mc is IsoFightingElement)
            {
               _loc2_ = _loc5_[_loc6_].mc;
               if(_loc2_.PlayerID == Constants.PLAYER_ENEMY)
               {
                  if(_loc2_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_BUILDING_TOWNHALL)
                  {
                     IsoFightingElement(_loc2_).die();
                     Quest.elementKilled(_loc2_);
                     _loc9_++;
                     removeFromMapNoResources(_loc2_,Constants.SELL_REASON_DEBUG);
                  }
                  else
                  {
                     _loc3_ = _loc2_;
                  }
               }
            }
            _loc6_++;
         }
         if(_loc9_ == 0)
         {
            if(_loc3_ != null)
            {
               Quest.elementKilled(_loc3_);
               removeFromMapNoResources(_loc3_,Constants.SELL_REASON_DEBUG);
            }
            Timer(param1.target).stop();
         }
      }
      
      public static function cleanAllMapTiles() : void
      {
         var _loc1_:IsoFightingElement = null;
         var _loc2_:Number = NaN;
         var _loc3_:Array = null;
         var _loc4_:* = 0;
         var _loc5_:int = 0;
         MapInitializer.iGoldBefore = Base.Player.iGold;
         MapInitializer.iExpBefore = Base.Player.iExperience;
         _loc3_ = Base.Main.buildingArray;
         _loc5_ = int(_loc3_.length);
         _loc4_ = int(_loc5_ - 1);
         while(_loc4_ >= 0)
         {
            if(_loc3_[_loc4_] != null && _loc3_[_loc4_].mc is IsoFightingElement)
            {
               _loc1_ = _loc3_[_loc4_].mc;
               IsoFightingElement(_loc1_).die();
               Quest.elementKilled(_loc1_);
               _loc1_.inServer = false;
               removeFromMapNoResources(_loc1_,Constants.SELL_REASON_DEBUG);
            }
            _loc4_--;
         }
         Base.Commands.addCommand({
            "cmd":Constants.CMD_CLEAR_TILES_AREA,
            "args":[Base.Main.townID,0,0,Config.EI_MAP_WIDTH - 1,Config.EI_MAP_HEIGHT - 1,""]
         },true);
      }
      
      public static function cleanBorderTiles() : void
      {
         safeAreaClean(0,0,99,19);
         safeAreaClean(0,20,19,79);
         safeAreaClean(80,20,99,79);
         safeAreaClean(0,80,99,99);
      }
      
      public static function safeAreaClean(param1:int, param2:int, param3:int, param4:int) : void
      {
         var _loc5_:* = 0;
         var _loc6_:IsoElement = null;
         var _loc7_:Array = null;
         var _loc8_:* = 0;
         var _loc9_:int = 0;
         var _loc10_:Array = null;
         _loc7_ = new Array();
         _loc8_ = 0;
         _loc5_ = int(Base.Main.buildingArray.length - 1);
         while(_loc5_ >= 0)
         {
            if(Base.Main.buildingArray[_loc5_] != -1 && Base.Main.buildingArray[_loc5_] != null)
            {
               if(Base.Main.buildingArray[_loc5_].mc != null && Boolean(Base.Main.buildingArray[_loc5_]))
               {
                  _loc6_ = Base.Main.buildingArray[_loc5_].mc;
                  if(_loc6_.buildingReference.tx >= param1 && _loc6_.buildingReference.tx <= param3 && _loc6_.buildingReference.ty >= param2 && _loc6_.buildingReference.ty <= param4)
                  {
                     _loc8_++;
                     _loc9_ = _loc6_.buildingReference.building.subcat_functional;
                     _loc10_ = new Array(Constants.SUBCATFUNC_UNIT_COW,Constants.SUBCATFUNC_UNIT_BOAR,Constants.SUBCATFUNC_UNIT_SHEEP,Constants.SUBCATFUNC_UNIT_HORSE);
                     if(_loc6_ is IsoUnit && _loc6_.buildingReference.building.race == Base.Player.currentRace && _loc6_.PlayerID == Constants.PLAYER_SELF && !Utils.inArray(_loc9_,_loc10_))
                     {
                        saveUnit(_loc6_ as IsoUnit);
                     }
                     else if(_loc6_ is IsoBuilding)
                     {
                        if(_loc6_.inServer)
                        {
                           Base.Commands.addCommand({
                              "cmd":Constants.CMD_SELL,
                              "args":[_loc6_.buildingReference.tx,_loc6_.buildingReference.ty,_loc6_.buildingReference.building.id,Base.Main.townID,Constants.PARAM_DONT_MODIFY_RESOURCES,Constants.SELL_REASON_CLEAN_BORDER + "_" + Base.Main.currentQuestId]
                           });
                        }
                        Base.Main.removeDirectBuilding(_loc6_.buildingReference,false);
                     }
                     else if(_loc6_ is IsoUnit)
                     {
                        if(_loc6_.inServer)
                        {
                           Base.Commands.addCommand({
                              "cmd":Constants.CMD_SELL,
                              "args":[IsoUnit(_loc6_).iLastPosSentToServerX,IsoUnit(_loc6_).iLastPosSentToServerY,_loc6_.buildingReference.building.id,Base.Main.townID,Constants.PARAM_DONT_MODIFY_RESOURCES,Constants.SELL_REASON_CLEAN_BORDER + "_" + Base.Main.currentQuestId]
                           });
                        }
                        Base.Main.removeElementByBuildRef(_loc6_.buildingReference,true);
                     }
                  }
               }
            }
            _loc5_--;
         }
      }
      
      public static function saveUnit(param1:IsoUnit) : void
      {
         var _loc2_:Object = null;
         if(Base.Iso.eTownHall != null && Base.Iso.eTownHall.buildingReference != null)
         {
            _loc2_ = Base.Iso.encontrarTileProximaLibre(Base.Iso.eTownHall.buildingReference.tx,Base.Iso.eTownHall.buildingReference.ty,true);
         }
         else
         {
            _loc2_ = Base.Iso.encontrarTileProximaLibre(50,50,true);
         }
         if(_loc2_.encontrado)
         {
            param1.moveTo(_loc2_.tx,_loc2_.ty);
         }
         else
         {
            Base.Main.storeItem(param1.buildingReference,false,true,true);
         }
      }
      
      public static function cleanaAllMapForAssault(param1:String) : void
      {
         var _loc2_:IsoElement = null;
         var _loc3_:Number = NaN;
         var _loc4_:Array = null;
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         var _loc7_:int = 0;
         var _loc8_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         var _loc11_:int = 0;
         var _loc12_:int = 0;
         var _loc13_:String = null;
         _loc13_ = getEnemyFaction(param1);
         _loc8_ = int(Base.Main.tileArray.length);
         _loc5_ = 0;
         while(_loc5_ < _loc8_)
         {
            _loc6_ = _loc5_ % Config.EI_MAP_WIDTH;
            _loc7_ = int(_loc5_ / Config.EI_MAP_WIDTH);
            _loc9_ = Base.Iso.getLargeTile(_loc6_,_loc7_);
            if(Base.Main.tileArray[_loc5_] != -1 && Base.Main.tileArray[_loc5_] != null)
            {
               if(Base.Main.tileArray[_loc5_].mc != null)
               {
                  _loc2_ = Base.Main.tileArray[_loc5_].mc;
                  if(_loc2_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_RESOURCE_GOLD && _loc2_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_RESOURCE_REGEN && _loc2_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_RESOURCE_TREE && _loc2_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_RESOURCE_STONE && _loc2_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_RESOURCE_TREE && _loc2_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_HORSE && _loc2_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_SHEEP && _loc2_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_COW && _loc2_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_BOAR)
                  {
                     if(_loc2_ is IsoUnit && _loc2_.buildingReference.building.race == _loc13_)
                     {
                        Base.Main.removeElementByBuildRef(Base.Main.tileArray[_loc5_],true);
                     }
                     else if(_loc2_ is IsoBuilding)
                     {
                        if(_loc9_ < 0 || _loc2_.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_LOST)
                        {
                           Base.Main.removeElement(_loc5_,false);
                        }
                     }
                  }
               }
            }
            _loc5_++;
         }
      }
      
      public static function trollsBack() : void
      {
         var _loc1_:IsoFightingElement = null;
         var _loc2_:Number = NaN;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc3_:Array = Base.Iso.arEnemyIsoFightingElements;
         _loc5_ = int(_loc3_.length);
         _loc4_ = 0;
         while(_loc4_ < _loc5_)
         {
            _loc1_ = _loc3_[_loc4_];
            if(_loc1_.bAttacking)
            {
               if(!(_loc1_ is IsoUnit && IsoUnit(_loc1_).iaIA.ciaCollectiveIA != null))
               {
                  _loc1_.bAttacking = false;
                  _loc1_.TargetElement = null;
                  IsoUnit(_loc1_).iaIA.iState = IA.STATE_FORCE_MOVE;
                  IsoUnit(_loc1_).IA_Move(IsoUnit(_loc1_).iOriginTx,IsoUnit(_loc1_).iOriginTy);
               }
            }
            _loc4_++;
         }
      }
      
      public static function spawnVillager(param1:int, param2:int) : void
      {
         var _loc3_:int = 0;
         var _loc4_:Object = null;
         var _loc5_:Array = null;
         var _loc6_:int = 0;
         var _loc7_:StaticData = null;
         var _loc8_:IsoElement = null;
         _loc5_ = MapInitializer.getIds(Constants.SUBCATFUNC_UNIT_PEASANT,Base.Player.currentRace);
         _loc6_ = Math.floor(Math.random() * _loc5_.length);
         _loc7_ = StaticDataLibrary.api.getItem(_loc5_[_loc6_]);
         _loc4_ = Base.Iso.encontrarTileProximaLibreRandom(param1,param2);
         _loc3_ = _loc4_.ty * Config.EI_MAP_WIDTH + _loc4_.tx;
         _loc8_ = Base.Main.addElement(_loc3_,_loc7_,true,false,Constants.PLAYER_SELF);
         if(_loc8_ != null)
         {
            MapInitializer.buyElementNoResources(_loc8_);
         }
      }
      
      public static function spawnUnit(param1:int, param2:int, param3:int) : void
      {
         var _loc4_:int = 0;
         var _loc5_:Object = null;
         var _loc6_:Array = null;
         var _loc7_:int = 0;
         var _loc8_:StaticData = null;
         var _loc9_:IsoElement = null;
         _loc8_ = StaticDataLibrary.api.getItem(param3);
         _loc5_ = Base.Iso.encontrarTileProximaLibreRandom(param1,param2);
         _loc4_ = _loc5_.ty * Config.EI_MAP_WIDTH + _loc5_.tx;
         _loc9_ = Base.Main.addElement(_loc4_,_loc8_,true,false,Constants.PLAYER_SELF);
         if(_loc9_ != null)
         {
            MapInitializer.buyElementNoResources(_loc9_);
         }
      }
      
      public static function spawnRandomUnits(param1:int, param2:int, param3:Array) : void
      {
         var _loc4_:int = 0;
         var _loc5_:Object = null;
         var _loc6_:Array = null;
         var _loc7_:int = 0;
         var _loc8_:StaticData = null;
         var _loc9_:IsoElement = null;
         _loc6_ = param3;
         _loc7_ = Math.floor(Math.random() * _loc6_.length);
         _loc8_ = StaticDataLibrary.api.getItem(_loc6_[_loc7_]);
         _loc5_ = Base.Iso.encontrarTileProximaLibreRandom(param1,param2);
         _loc4_ = _loc5_.ty * Config.EI_MAP_WIDTH + _loc5_.tx;
         _loc9_ = Base.Main.addElement(_loc4_,_loc8_,true,false,Constants.PLAYER_SELF);
         if(_loc9_ != null)
         {
            MapInitializer.buyElementNoResources(_loc9_);
         }
      }
      
      public static function spawnDebugUnits(param1:Array, param2:Array = null, param3:Boolean = true, param4:Point = null) : void
      {
         var _loc5_:int = 0;
         var _loc6_:StaticData = null;
         var _loc7_:IsoElement = null;
         var _loc8_:Object = null;
         var _loc10_:int = 0;
         if(param4 == null)
         {
            param4 = new Point(70,70);
         }
         var _loc9_:int = 0;
         while(_loc9_ < param1.length)
         {
            _loc10_ = 0;
            while(_loc10_ < (param2 == null || param2.length == 0 ? 1 : (param2.length == 1 ? param2[0] : param2[_loc9_])))
            {
               _loc6_ = StaticDataLibrary.api.getItem(param1[_loc9_]);
               _loc8_ = Base.Iso.encontrarTileProximaLibreRandom(param4.x,param4.y);
               _loc5_ = _loc8_.ty * Config.EI_MAP_WIDTH + _loc8_.tx;
               _loc7_ = Base.Main.addElement(_loc5_,_loc6_,false,false,param3 ? int(Constants.PLAYER_ENEMY) : int(Constants.PLAYER_SELF));
               _loc10_++;
            }
            _loc9_++;
         }
      }
      
      public static function spawnInit() : void
      {
         Tracing.Trace("SPAWN INIT");
         MapInitializer.cleanBorderTiles();
         Base.Main.currentQuestId = MapInitializer.setCorrectQuest(Base.Main.currentQuestId);
         spawnQuestInMap(Base.Main.currentQuestId);
         if(!Base.Main.tutorialMode)
         {
            if(Base.Main.showNews)
            {
               Base.Main.deferredPopupQuestInfo = true;
            }
            else
            {
               Base.PopUp.openPopupQuestInfo();
            }
         }
         MapInitializer.spawnRemainingIdleTrolls();
      }
      
      public static function evalShowQuestCinematic(param1:Boolean = true) : Boolean
      {
         var _loc2_:Boolean = false;
         var _loc3_:SharedObject = SharedObject.getLocal("QuestInfo_" + Base.Commands.phpsessid);
         if(_loc3_.data.questID != Base.Main.currentQuestId)
         {
            _loc2_ = true;
            if(param1)
            {
               _loc3_.data.questID = Base.Main.currentQuestId;
               _loc3_.flush();
            }
         }
         return _loc2_;
      }
      
      public static function onClosePopup() : void
      {
         var travelPos:Point = null;
         var arriveFunc:Function = null;
         if(!MapInitializer.evalShowQuestCinematic())
         {
            return;
         }
         if(Base.Iso.eTreasureChest != null && Base.Iso.eTreasureChest.buildingReference != null)
         {
            travelPos = new Point(Base.Iso.eTreasureChest.buildingReference.tx,Base.Iso.eTreasureChest.buildingReference.ty);
            arriveFunc = function():void
            {
               Base.Iso.eTreasureChest.glow();
            };
         }
         if(travelPos != null)
         {
            Base.Main.scene.moveTo(travelPos.x,travelPos.y,true,0.5,true,2000,arriveFunc,null,"");
         }
      }
      
      public static function attacksInit() : void
      {
         Tracing.Trace("ATTACKS INIT");
         if(Config.HEAVY_SIEGE && Base.Player.iLevel >= Config.MIN_LEVEL_ATTACK_SIEGE_HEAVY && Base.Main.clientTimestamp() > Base.Player.heavySiegePeriodTimestamp + Config.HEAVY_SIEGE_PERIOD && HeavySiegeCollectiveAI.heavySiege == null)
         {
            if(Base.Player.heavySiegeAttackTimestamp == 0)
            {
               Base.Player.heavySiegeAttackTimestamp = Base.Main.clientTimestamp();
               Base.Commands.addCommand({
                  "cmd":Constants.CMD_START_HEAVY_SIEGE,
                  "args":[]
               });
            }
            MapInitializer.siegeTownHeavy(Config.HEAVY_SIEGE_ATTACK_WAIT - (Base.Main.clientTimestamp() - Base.Player.heavySiegeAttackTimestamp));
         }
         else if(Base.Player.iLevel >= Config.MIN_LEVEL_ATTACK_SIEGE_3)
         {
            if(Math.random() <= 0.1)
            {
               MapInitializer.siegeTownArmy();
            }
         }
         else if(Base.Player.iLevel >= Config.MIN_LEVEL_ATTACK_SIEGE_2)
         {
            if(Math.random() <= 0.1)
            {
               MapInitializer.assaultTownStampede();
            }
         }
         else if(Base.Player.iLevel >= Config.MIN_LEVEL_ATTACK_SIEGE_1)
         {
            if(Math.random() <= 0.1)
            {
               if(Base.Player.currentRace == Constants.FACTION_HUMAN)
               {
                  MapInitializer.siegeTown();
               }
               else if(Base.Player.currentRace == Constants.FACTION_TROLL)
               {
                  MapInitializer.siegeTrollTown();
               }
            }
         }
         if(Base.Player.iLevel >= Config.MIN_LEVEL_ATTACKS_1)
         {
            MapInitializer.spawnRemainingMenaces(null,7);
         }
         if(Base.Player.iLevel >= Config.MIN_LEVEL_ATTACKS_2)
         {
            MapInitializer.spawnRemainingMenaces(null,14);
         }
         if(Base.Player.iLevel >= Config.MIN_LEVEL_ATTACKS_3)
         {
            MapInitializer.spawnRemainingMenaces(null,21);
         }
      }
      
      public static function repatriarAnimalsEnElMeuTerritori() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:IsoElement = null;
         _loc4_ = int(Base.Iso.vUpdatableElements.length);
         _loc3_ = 0;
         while(_loc3_ < _loc4_)
         {
            _loc5_ = Base.Iso.vUpdatableElements[_loc3_];
            if(_loc5_ is IsoUnit && (_loc5_.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_SHEEP || _loc5_.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_HORSE || _loc5_.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_COW || _loc5_.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_BOAR) && _loc5_.PlayerID != Constants.PLAYER_SELF)
            {
               _loc1_ = Base.Iso.getLargeTile(_loc5_.buildingReference.tx,_loc5_.buildingReference.ty);
               _loc2_ = Base.Main.ownedGrid.indexOf(_loc1_);
               if(_loc2_ >= 0)
               {
                  _loc5_.PlayerID = Constants.PLAYER_SELF;
               }
            }
            _loc3_++;
         }
      }
      
      public static function buyElementNoResources(param1:IsoElement) : void
      {
         if(param1 != null)
         {
            Base.Commands.addCommand({
               "cmd":Constants.CMD_BUY,
               "args":[param1.buildingReference.building.id,param1.buildingReference.tx,param1.buildingReference.ty,param1.buildingReference.frame,Base.Main.townID,Constants.PARAM_DONT_MODIFY_RESOURCES,1,param1.buildingReference.building.type]
            });
            param1.inServer = true;
         }
      }
      
      public static function removeFromMapNoResources(param1:IsoElement, param2:String) : void
      {
         if(param1 is IsoUnit && param1.buildingReference != null)
         {
            if(param1.inServer)
            {
               Base.Commands.addCommand({
                  "cmd":Constants.CMD_SELL,
                  "args":[IsoUnit(param1).iLastPosSentToServerX,IsoUnit(param1).iLastPosSentToServerY,param1.buildingReference.building.id,Base.Main.townID,Constants.PARAM_DONT_MODIFY_RESOURCES,param2]
               });
            }
            Base.Main.removeElementByBuildRef(param1.buildingReference);
         }
         else if(param1 is IsoBuilding && param1.buildingReference != null)
         {
            if(param1.inServer)
            {
               Base.Commands.addCommand({
                  "cmd":Constants.CMD_SELL,
                  "args":[param1.buildingReference.tx,param1.buildingReference.ty,param1.buildingReference.building.id,Base.Main.townID,Constants.PARAM_DONT_MODIFY_RESOURCES,param2]
               });
            }
            Base.Main.removeElement(param1.buildingReference.ty * Config.EI_MAP_WIDTH + param1.buildingReference.tx,false);
         }
      }
      
      public static function sellNoResourcesBRef(param1:BuildingReference, param2:String) : void
      {
         if(param1.mc == null || param1.mc.inServer)
         {
            Base.Commands.addCommand({
               "cmd":Constants.CMD_SELL,
               "args":[param1.tx,param1.ty,param1.building.id,Base.Main.townID,Constants.PARAM_DONT_MODIFY_RESOURCES,param2]
            });
         }
      }
      
      public static function checkOneVillager() : void
      {
         var _loc1_:int = 0;
         _loc1_ = Base.Iso.countPlayerVillagers();
         if(_loc1_ == 0)
         {
            spawnVillager(Config.EI_MAP_WIDTH / 2 + 4,Config.EI_MAP_HEIGHT / 2 + 4);
         }
      }
      
      public static function siegeTown() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         var _loc7_:Boolean = false;
         var _loc8_:StaticData = null;
         var _loc9_:IsoUnit = null;
         var _loc10_:Object = null;
         var _loc11_:CollectiveIA = null;
         var _loc12_:Array = null;
         var _loc13_:Array = null;
         var _loc14_:Array = null;
         _loc3_ = 47;
         _loc4_ = Config.EI_MAP_HEIGHT - 4;
         _loc12_ = new Array();
         _loc13_ = new Array();
         _loc14_ = new Array();
         _loc11_ = new CollectiveIA(null,Constants.COLLECTIVEIA_STATE_VILLAGE_SIEGE,_loc3_,_loc4_,1);
         _loc8_ = StaticDataLibrary.api.getItem(Constants.ID_UNIT_FOOTMAN_2);
         _loc1_ = 0;
         while(_loc1_ < 11)
         {
            if(_loc1_ != 5)
            {
               _loc10_ = Base.Iso.encontrarTileProximaLibreRandom(_loc3_ + _loc1_,_loc4_);
               _loc5_ = _loc10_.ty * Config.EI_MAP_WIDTH + _loc10_.tx;
               _loc9_ = IsoUnit(Base.Main.addElement(_loc5_,_loc8_,false,false,Constants.PLAYER_ENEMY));
               _loc9_.iaIA.ciaCollectiveIA = _loc11_;
               if(_loc1_ < 5)
               {
                  _loc12_.push(_loc9_.buildingReference);
               }
               else
               {
                  _loc13_.push(_loc9_.buildingReference);
               }
            }
            _loc1_++;
         }
         _loc8_ = StaticDataLibrary.api.getItem(Constants.ID_UNIT_ARCHER_2);
         _loc1_ = 0;
         while(_loc1_ < 11)
         {
            if(_loc1_ != 5)
            {
               _loc10_ = Base.Iso.encontrarTileProximaLibreRandom(_loc3_ + _loc1_,_loc4_ + 1);
               _loc5_ = _loc10_.ty * Config.EI_MAP_WIDTH + _loc10_.tx;
               _loc9_ = IsoUnit(Base.Main.addElement(_loc5_,_loc8_,false,false,Constants.PLAYER_ENEMY));
               _loc9_.iaIA.ciaCollectiveIA = _loc11_;
               if(_loc1_ < 5)
               {
                  _loc12_.push(_loc9_.buildingReference);
               }
               else
               {
                  _loc13_.push(_loc9_.buildingReference);
               }
            }
            _loc1_++;
         }
         _loc11_.arGroup1 = _loc12_;
         _loc11_.arGroup2 = _loc13_;
         _loc8_ = StaticDataLibrary.api.getItem(Constants.ID_UNIT_SIEGE_ESCORPION);
         _loc1_ = 0;
         while(_loc1_ < 5)
         {
            _loc10_ = Base.Iso.encontrarTileProximaLibreRandom(_loc3_ + _loc1_ + 3,_loc4_ + 3);
            _loc5_ = _loc10_.ty * Config.EI_MAP_WIDTH + _loc10_.tx;
            _loc9_ = IsoUnit(Base.Main.addElement(_loc5_,_loc8_,false,false,Constants.PLAYER_ENEMY));
            _loc9_.iaIA.ciaCollectiveIA = _loc11_;
            _loc14_.push(_loc9_.buildingReference);
            _loc1_++;
         }
         _loc11_.arSiege = _loc14_;
         _loc8_ = StaticDataLibrary.api.getItem(Constants.ID_UNIT_MOUNTED_2);
         _loc10_ = Base.Iso.encontrarTileProximaLibreRandom(_loc3_ + 5,_loc4_ - 2);
         _loc5_ = _loc10_.ty * Config.EI_MAP_WIDTH + _loc10_.tx;
         _loc9_ = IsoUnit(Base.Main.addElement(_loc5_,_loc8_,false,false,Constants.PLAYER_ENEMY));
         _loc11_.eCaptain = _loc9_;
         _loc9_.iaIA.ciaCollectiveIA = _loc11_;
      }
      
      public static function siegeTrollTown() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         var _loc7_:Boolean = false;
         var _loc8_:StaticData = null;
         var _loc9_:IsoUnit = null;
         var _loc10_:Object = null;
         var _loc11_:CollectiveIA = null;
         var _loc12_:Array = null;
         var _loc13_:Array = null;
         var _loc14_:Array = null;
         var _loc15_:Array = [Constants.ID_UNIT_TROLL_1,Constants.ID_UNIT_TROLL_2,Constants.ID_UNIT_TROLL_3,Constants.ID_UNIT_TROLL_4,Constants.ID_UNIT_TROLL_5,Constants.ID_UNIT_TROLL_6,Constants.ID_UNIT_TROLL_7,Constants.ID_UNIT_TROLL_8,Constants.ID_UNIT_TROLL_RAVAGER];
         var _loc16_:Array = [Constants.ID_UNIT_TROLL_AXETHROWER,Constants.ID_UNIT_TROLL_ARCHER];
         var _loc17_:Array = [Constants.ID_UNIT_TROLL_SIEGE_1,Constants.ID_UNIT_TROLL_SIEGE_2,Constants.ID_UNIT_TROLL_SIEGE_3,Constants.ID_UNIT_TROLL_SIEGE_4];
         _loc3_ = 47;
         _loc4_ = Config.EI_MAP_HEIGHT - 4;
         _loc12_ = new Array();
         _loc13_ = new Array();
         _loc14_ = new Array();
         _loc11_ = new CollectiveIA(null,Constants.COLLECTIVEIA_STATE_VILLAGE_SIEGE,_loc3_,_loc4_,1);
         _loc1_ = 0;
         while(_loc1_ < 11)
         {
            _loc8_ = new StaticData(StaticDataLibrary.api.getItem(_loc15_[Math.floor(Math.random() * _loc15_.length)]));
            if(_loc1_ != 5)
            {
               _loc10_ = Base.Iso.encontrarTileProximaLibreRandom(_loc3_ + _loc1_,_loc4_);
               _loc5_ = _loc10_.ty * Config.EI_MAP_WIDTH + _loc10_.tx;
               _loc9_ = IsoUnit(Base.Main.addElement(_loc5_,_loc8_,false,false,Constants.PLAYER_ENEMY));
               _loc9_.iaIA.ciaCollectiveIA = _loc11_;
               if(_loc1_ < 5)
               {
                  _loc12_.push(_loc9_.buildingReference);
               }
               else
               {
                  _loc13_.push(_loc9_.buildingReference);
               }
            }
            _loc1_++;
         }
         _loc1_ = 0;
         while(_loc1_ < 11)
         {
            _loc8_ = new StaticData(StaticDataLibrary.api.getItem(_loc16_[Math.floor(Math.random() * _loc16_.length)]));
            if(_loc1_ != 5)
            {
               _loc10_ = Base.Iso.encontrarTileProximaLibreRandom(_loc3_ + _loc1_,_loc4_ + 1);
               _loc5_ = _loc10_.ty * Config.EI_MAP_WIDTH + _loc10_.tx;
               _loc9_ = IsoUnit(Base.Main.addElement(_loc5_,_loc8_,false,false,Constants.PLAYER_ENEMY));
               _loc9_.iaIA.ciaCollectiveIA = _loc11_;
               if(_loc1_ < 5)
               {
                  _loc12_.push(_loc9_.buildingReference);
               }
               else
               {
                  _loc13_.push(_loc9_.buildingReference);
               }
            }
            _loc1_++;
         }
         _loc11_.arGroup1 = _loc12_;
         _loc11_.arGroup2 = _loc13_;
         _loc8_ = new StaticData(StaticDataLibrary.api.getItem(_loc17_[Math.floor(Math.random() * _loc17_.length)]));
         _loc1_ = 0;
         while(_loc1_ < 5)
         {
            _loc10_ = Base.Iso.encontrarTileProximaLibreRandom(_loc3_ + _loc1_ + 3,_loc4_ + 3);
            _loc5_ = _loc10_.ty * Config.EI_MAP_WIDTH + _loc10_.tx;
            _loc9_ = IsoUnit(Base.Main.addElement(_loc5_,_loc8_,false,false,Constants.PLAYER_ENEMY));
            _loc9_.iaIA.ciaCollectiveIA = _loc11_;
            _loc14_.push(_loc9_.buildingReference);
            _loc1_++;
         }
         _loc11_.arSiege = _loc14_;
         _loc8_ = StaticDataLibrary.api.getItem(Constants.ID_UNIT_TROLL_RHINORIDER);
         _loc10_ = Base.Iso.encontrarTileProximaLibreRandom(_loc3_ + 5,_loc4_ - 2);
         _loc5_ = _loc10_.ty * Config.EI_MAP_WIDTH + _loc10_.tx;
         _loc9_ = IsoUnit(Base.Main.addElement(_loc5_,_loc8_,false,false,Constants.PLAYER_ENEMY));
         _loc11_.eCaptain = _loc9_;
         _loc9_.iaIA.ciaCollectiveIA = _loc11_;
      }
      
      public static function assaultTownStampede() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         var _loc7_:Boolean = false;
         var _loc8_:StaticData = null;
         var _loc9_:IsoUnit = null;
         var _loc10_:Object = null;
         var _loc11_:CollectiveIA = null;
         var _loc12_:Array = null;
         var _loc13_:Array = null;
         var _loc14_:int = 0;
         var _loc15_:* = 0;
         var _loc16_:int = 0;
         var _loc17_:int = 0;
         _loc3_ = 47;
         _loc4_ = Config.EI_MAP_HEIGHT - 4;
         _loc12_ = new Array();
         _loc13_ = new Array();
         if(Base.Player.currentRace == Constants.FACTION_HUMAN)
         {
            _loc16_ = int(Constants.ID_UNIT_TROLL_RHINORIDER);
            _loc17_ = int(Constants.ID_UNIT_TROLL_WAR);
         }
         else
         {
            _loc16_ = int(Constants.ID_UNIT_ELEPHANT);
            _loc17_ = int(Constants.ID_UNIT_MOUNTED_4);
         }
         _loc11_ = new CollectiveIA(null,Constants.COLLECTIVEIA_STATE_BIGMOUNTS_ASSAULT,_loc3_,_loc4_,1);
         _loc15_ = 0;
         _loc1_ = 0;
         while(_loc1_ < 6)
         {
            _loc8_ = new StaticData(StaticDataLibrary.api.getItem(_loc16_));
            _loc14_ = _loc1_ <= 3 ? 0 : 1;
            if(_loc1_ == 3)
            {
               _loc15_ = 0;
            }
            _loc10_ = Base.Iso.encontrarTileProximaLibreRandom(_loc3_ + _loc15_,_loc4_ + _loc14_);
            _loc5_ = _loc10_.ty * Config.EI_MAP_WIDTH + _loc10_.tx;
            _loc9_ = IsoUnit(Base.Main.addElement(_loc5_,_loc8_,false,false,Constants.PLAYER_ENEMY));
            _loc9_.iaIA.ciaCollectiveIA = _loc11_;
            if(_loc1_ < 3)
            {
               _loc12_.push(_loc9_);
            }
            else
            {
               _loc13_.push(_loc9_);
            }
            _loc15_++;
            _loc1_++;
         }
         _loc11_.arGroup1 = _loc12_;
         _loc11_.arGroup2 = _loc13_;
         _loc8_ = new StaticData(StaticDataLibrary.api.getItem(_loc17_));
         _loc10_ = Base.Iso.encontrarTileProximaLibre(_loc10_.tx,_loc10_.ty - 3);
         _loc5_ = _loc10_.ty * Config.EI_MAP_WIDTH + _loc10_.tx;
         _loc9_ = IsoUnit(Base.Main.addElement(_loc5_,_loc8_,false,false,Constants.PLAYER_ENEMY));
         _loc11_.eCaptain = _loc9_;
         _loc9_.iaIA.ciaCollectiveIA = _loc11_;
      }
      
      public static function siegeTownArmy() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         var _loc7_:Boolean = false;
         var _loc8_:StaticData = null;
         var _loc9_:IsoUnit = null;
         var _loc10_:Object = null;
         var _loc11_:CollectiveIA = null;
         var _loc12_:Array = null;
         var _loc13_:Array = null;
         var _loc14_:int = 0;
         var _loc15_:int = 0;
         var _loc16_:Array = null;
         var _loc17_:Array = null;
         var _loc18_:Array = null;
         _loc16_ = new Array();
         _loc17_ = new Array();
         _loc18_ = new Array();
         _loc15_ = 3;
         switch(Base.Player.currentRace)
         {
            case Constants.FACTION_HUMAN:
               _loc14_ = int(Constants.ID_UNIT_PEASANT_FEMALE);
               _loc13_ = [Constants.ID_UNIT_TROLL_SIEGE_1,Constants.ID_UNIT_TROLL_SIEGE_2];
               break;
            case Constants.FACTION_TROLL:
               _loc14_ = int(Constants.ID_UNIT_TROLL_PEASANT_FEMALE);
               _loc13_ = [Constants.ID_UNIT_SIEGE_CATAPULTA,Constants.ID_UNIT_SIEGE_ESCORPION];
         }
         _loc12_ = MapInitializer.getEnemyIds();
         _loc3_ = 5;
         _loc4_ = Math.floor((Config.EI_MAP_HEIGHT - 17) / 2);
         _loc11_ = new CollectiveIA(null,Constants.COLLECTIVEIA_STATE_ARMY_ASSAULT,_loc3_,_loc4_,1);
         _loc1_ = 0;
         while(_loc1_ < 11)
         {
            _loc8_ = StaticDataLibrary.api.getItem(_loc13_[Math.floor(Math.random() * _loc13_.length)]);
            if(_loc1_ != 5 && _loc1_ != 11)
            {
               _loc10_ = Base.Iso.encontrarTileProximaLibreRandom(_loc3_,_loc4_ + _loc1_);
               _loc5_ = _loc10_.ty * Config.EI_MAP_WIDTH + _loc10_.tx;
               _loc9_ = IsoUnit(Base.Main.addElement(_loc5_,_loc8_,false,false,Constants.PLAYER_ENEMY));
               _loc9_.iaIA.ciaCollectiveIA = _loc11_;
               if(_loc1_ < 5)
               {
                  _loc16_.push(_loc9_.buildingReference);
               }
               else if(_loc1_ > 5 && _loc1_ < 11)
               {
                  _loc17_.push(_loc9_.buildingReference);
               }
               else
               {
                  _loc18_.push(_loc9_.buildingReference);
               }
            }
            _loc1_++;
         }
         _loc1_ = 0;
         while(_loc1_ < 11)
         {
            _loc8_ = StaticDataLibrary.api.getItem(_loc12_[Math.floor(Math.random() * _loc12_.length)]);
            if(_loc1_ != 5 && _loc1_ != 11)
            {
               _loc10_ = Base.Iso.encontrarTileProximaLibreRandom(_loc3_ - 1,_loc4_ + _loc1_);
               _loc5_ = _loc10_.ty * Config.EI_MAP_WIDTH + _loc10_.tx;
               _loc9_ = IsoUnit(Base.Main.addElement(_loc5_,_loc8_,false,false,Constants.PLAYER_ENEMY));
               _loc9_.iaIA.ciaCollectiveIA = _loc11_;
               if(_loc1_ < 5)
               {
                  _loc16_.push(_loc9_.buildingReference);
               }
               else if(_loc1_ > 5 && _loc1_ < 11)
               {
                  _loc17_.push(_loc9_.buildingReference);
               }
               else
               {
                  _loc18_.push(_loc9_.buildingReference);
               }
            }
            _loc1_++;
         }
         _loc1_ = 0;
         while(_loc1_ < 11)
         {
            _loc8_ = StaticDataLibrary.api.getItem(_loc12_[Math.floor(Math.random() * _loc12_.length)]);
            if(_loc1_ != 5 && _loc1_ != 11)
            {
               _loc10_ = Base.Iso.encontrarTileProximaLibreRandom(_loc3_ - 2,_loc4_ + _loc1_);
               _loc5_ = _loc10_.ty * Config.EI_MAP_WIDTH + _loc10_.tx;
               _loc9_ = IsoUnit(Base.Main.addElement(_loc5_,_loc8_,false,false,Constants.PLAYER_ENEMY));
               _loc9_.iaIA.ciaCollectiveIA = _loc11_;
               if(_loc1_ < 5)
               {
                  _loc16_.push(_loc9_.buildingReference);
               }
               else if(_loc1_ > 5 && _loc1_ < 11)
               {
                  _loc17_.push(_loc9_.buildingReference);
               }
               else
               {
                  _loc18_.push(_loc9_.buildingReference);
               }
            }
            _loc1_++;
         }
         _loc11_.arSiege = _loc16_;
         _loc11_.arGroup1 = _loc17_;
         _loc11_.arGroup2 = _loc18_;
         _loc8_ = StaticDataLibrary.api.getItem(_loc14_);
         _loc10_ = Base.Iso.encontrarTileProximaLibreRandom(_loc3_ + 12,_loc4_);
         _loc5_ = _loc10_.ty * Config.EI_MAP_WIDTH + _loc10_.tx;
         _loc9_ = IsoUnit(Base.Main.addElement(_loc5_,_loc8_,false,false,Constants.PLAYER_SELF));
         _loc11_.eCaptain = _loc9_;
         _loc9_.iaIA.ciaCollectiveIA = _loc11_;
      }
      
      public static function burnVillage() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:Array = null;
         var _loc5_:IsoFightingElement = null;
         var _loc6_:int = 0;
         var _loc7_:* = 0;
         _loc5_ = Base.Iso.eTownHall;
         if(_loc5_ != null)
         {
            _loc6_ = _loc5_.buildingReference.building.life;
            _loc5_.iHealth = _loc6_ / 2;
            _loc5_.updateVida();
         }
         _loc7_ = 0;
         var _loc8_:Array;
         _loc4_ = _loc8_ = Base.Iso.arPlayerIsoFightingElements;
         _loc8_;
         _loc2_ = int(_loc4_.length);
         _loc3_ = 0;
         while(_loc3_ < _loc2_)
         {
            _loc5_ = _loc4_[_loc3_];
            if(_loc5_ is IsoBuilding && _loc5_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_BUILDING_WALL && _loc5_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_BUILDING_DECO)
            {
               _loc6_ = _loc5_.buildingReference.building.life;
               _loc5_.iHealth = _loc6_ / 2;
               _loc5_.updateVida();
               _loc7_++;
               if(_loc7_ >= 5)
               {
                  break;
               }
            }
            _loc3_++;
         }
      }
      
      public static function centerMapOnElement(param1:IsoElement, param2:Boolean = false) : void
      {
         if(param1 != null)
         {
            centerMapOnPixel(param1.x,param1.y,param2);
         }
      }
      
      public static function centerMapOnTile(param1:int, param2:int, param3:Boolean = false) : void
      {
         var _loc4_:Object = null;
         if(param1 >= 0 && param1 < Config.EI_MAP_WIDTH && param2 >= 0 && param2 < Config.EI_MAP_HEIGHT)
         {
            _loc4_ = Utils.TileToPixel(param1,param2);
            centerMapOnPixel(_loc4_.x,_loc4_.y,param3);
         }
      }
      
      private static function centerMapOnPixel(param1:int, param2:int, param3:Boolean = false) : void
      {
         var _loc6_:Number = NaN;
         var _loc7_:Number = NaN;
         var _loc4_:Number = param1 * Base.Main.currentZoom + Base.Main.buildingLayer.x;
         var _loc5_:Number = param2 * Base.Main.currentZoom + Base.Main.buildingLayer.y;
         if(_loc4_ < 0 || _loc4_ > Base.Main.getStage().stageWidth || _loc5_ < 0 || _loc5_ > Base.Main.getStage().stageHeight - 120 || param3)
         {
            _loc6_ = Base.Main.getStage().stageWidth / 2 - _loc4_;
            _loc7_ = Base.Main.getStage().stageHeight / 2 - _loc5_;
            Base.Main.moveMap(_loc6_,_loc7_);
         }
      }
      
      public static function spawnAlliedTroops(param1:IsoBuilding) : void
      {
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:IsoUnit = null;
         var _loc6_:StaticData = null;
         var _loc7_:Object = null;
         _loc6_ = StaticDataLibrary.api.getItem(Constants.ID_UNIT_ALLIANCE_KNIGHT);
         _loc2_ = 0;
         while(_loc2_ < 3)
         {
            _loc3_ = 0;
            while(_loc3_ < 3)
            {
               _loc7_ = Base.Iso.encontrarTileProximaLibre(param1.buildingReference.tx,param1.buildingReference.ty,false,true);
               _loc4_ = _loc7_.ty * Config.EI_MAP_WIDTH + _loc7_.tx;
               _loc5_ = IsoUnit(Base.Main.addElement(_loc4_,_loc6_,false));
               MapInitializer.buyElementNoResources(_loc5_);
               _loc5_.IA_Move(param1.buildingReference.tx + _loc2_ + 1,param1.buildingReference.ty + _loc3_ + 1);
               _loc3_++;
            }
            _loc2_++;
         }
      }
      
      public static function calcularBBox(param1:Array) : BBox
      {
         var _loc2_:* = 0;
         var _loc4_:BuildingReference = null;
         var _loc3_:BBox = new BBox();
         _loc2_ = int(param1.length - 1);
         while(_loc2_ >= 0)
         {
            _loc4_ = param1[_loc2_].buildingReference;
            if(_loc4_ != null)
            {
               if(_loc4_.tx < _loc3_.txMin)
               {
                  _loc3_.txMin = _loc4_.tx;
               }
               if(_loc4_.ty < _loc3_.tyMin)
               {
                  _loc3_.tyMin = _loc4_.ty;
               }
               if(_loc4_.tx > _loc3_.txMax)
               {
                  _loc3_.txMax = _loc4_.tx;
               }
               if(_loc4_.ty > _loc3_.tyMax)
               {
                  _loc3_.tyMax = _loc4_.ty;
               }
            }
            _loc2_--;
         }
         return _loc3_;
      }
      
      public static function getEnemyFaction(param1:String) : String
      {
         var _loc2_:String = null;
         switch(param1)
         {
            case Constants.FACTION_HUMAN:
               _loc2_ = Constants.FACTION_TROLL;
               break;
            case Constants.FACTION_TROLL:
               _loc2_ = Constants.FACTION_HUMAN;
         }
         return _loc2_;
      }
      
      public static function getCurrentEnemyFaction() : String
      {
         return getEnemyFaction(Base.Player.currentRace);
      }
      
      public static function getBigTile(param1:uint, param2:uint) : uint
      {
         var _loc3_:uint = 0;
         return uint(param2 * Config.EI_TILES_IN_BIGTILE * 100 + param1 * Config.EI_TILES_IN_BIGTILE);
      }
      
      public static function getRandomBigTile(param1:uint) : uint
      {
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         switch(param1)
         {
            case 0:
               _loc2_ = 0;
               _loc3_ = Math.floor(Math.random() * 3);
               break;
            case 1:
               _loc2_ = Math.floor(Math.random() * 3);
               _loc3_ = 4;
               break;
            case 2:
               _loc2_ = Math.ceil(Math.random() * 4);
               _loc3_ = 0;
               break;
            case 3:
               _loc2_ = 4;
               _loc3_ = Math.ceil(Math.random() * 4);
         }
         return _loc3_ * 100 * Config.EI_TILES_IN_BIGTILE + _loc2_ * Config.EI_TILES_IN_BIGTILE;
      }
      
      public static function collectTreasure(param1:Array) : void
      {
         Base.Main.currentQuestId = parseInt(param1[1]);
         QuestsInMap.finalizeQuest();
      }
      
      public static function brigadaBrutal(... rest) : void
      {
         var _loc2_:int = 0;
         var _loc4_:uint = 0;
         var _loc5_:uint = 0;
         var _loc6_:uint = 0;
         var _loc7_:uint = 0;
         var _loc8_:uint = 0;
         var _loc10_:IsoElement = null;
         var _loc3_:int = int(Constants.ID_UNIT_LIGHTNING_DRAGON);
         var _loc9_:StaticData = StaticDataLibrary.api.getItem(_loc3_);
         _loc4_ = 0;
         while(_loc4_ <= 1)
         {
            _loc5_ = 0;
            while(_loc5_ <= 1)
            {
               _loc2_ = (1 + _loc5_ * 3) * Config.EI_TILES_IN_BIGTILE * Config.EI_MAP_WIDTH + (1 + _loc4_ * 3) * Config.EI_TILES_IN_BIGTILE;
               _loc8_ = 0;
               while(_loc8_ < 5)
               {
                  _loc10_ = Base.Main.addElement(_loc2_ + _loc8_,_loc9_,false,false,Constants.PLAYER_SELF);
                  if(_loc10_ != null)
                  {
                     IsoUnit(_loc10_).say("TU ERES LA BRIGADA BRUTAL!");
                  }
                  _loc8_++;
               }
               _loc5_++;
            }
            _loc4_++;
         }
      }
      
      public static function spawnMapQuest(param1:Array) : void
      {
         if(param1.length != 1)
         {
            if(param1[1] == "list")
            {
               Tracing.Trace("List of quests: \n" + "0: spawnPrincessVillage\n" + "1: spawnQuestGokuArchers\n" + "2: spawnQuestKidnappedUnits\n" + "3: spawnTreasureVillage\n" + "4: spawnPrisonersVillage\n" + "5: spawnQuestRebelTroll\n" + "6: spawnQuestPrinceArthur\n" + "7: Mill in flames\n" + "8: spawnQuestKaspar2\n" + "9: stone mines\n" + "10: spawnQuestKaspar4\n" + "11: animal cages\n" + "12: spawnQuestKaspar6\n" + "13: skeleton statues\n" + "14: Chineese Fireworks");
               "15: Golden Golem\n";
               "16: Viking Feast\n";
               "17: Black Yeti\n";
               "18: Aztec Rain\n";
               "19: Giant Vyper\n";
               "20: Tree of Life\n";
               "21: The Mummy\n";
            }
            else if(parseInt(param1[1]) >= 0 && parseInt(param1[1]) <= Config.NUM_QUESTS)
            {
               spawnQuestInMap(parseInt(param1[1]));
            }
            return;
         }
         Tracing.Trace("usage: spawnMapQuest <id>");
         Tracing.Trace("use: spawnMapQuest list to view available quests");
      }
      
      public static function spawnTournament() : void
      {
         var _loc1_:int = 0;
         var _loc3_:Array = null;
         var _loc4_:Point = null;
         var _loc5_:Point = null;
         var _loc6_:TournamentIA = null;
         var _loc7_:uint = 0;
         var _loc8_:Array = null;
         var _loc9_:Array = null;
         var _loc10_:Object = null;
         var _loc11_:IsoUnit = null;
         var _loc12_:* = 0;
         var _loc13_:int = 0;
         var _loc14_:* = 0;
         var _loc15_:BuildingReference = null;
         _loc1_ = 0;
         while(_loc1_ < Base.Main.buildingArray.length)
         {
            _loc15_ = Base.Main.buildingArray[_loc1_];
            if(_loc15_ != null && _loc15_.mc != null)
            {
               _loc15_.mc.PlayerID = Constants.PLAYER_NEUTRAL;
            }
            _loc1_++;
         }
         var _loc2_:Array = TournamentManager.playerArmy;
         _loc3_ = TournamentManager.enemyArmy;
         _loc4_ = new Point(10,59);
         _loc5_ = new Point(90,59);
         _loc8_ = [];
         _loc9_ = [];
         _loc12_ = 0;
         _loc13_ = 0;
         _loc14_ = 1;
         for each(var _loc18_ in _loc2_)
         {
            _loc7_ = _loc18_;
            _loc18_;
            if(_loc7_ > 0)
            {
               if(_loc14_ <= 20)
               {
                  _loc10_ = Base.Iso.encontrarTileProximaLibre(_loc4_.x + _loc13_,_loc4_.y - _loc12_ * 2,true);
                  _loc11_ = IsoUnit(MapInitializer.SpawnIdXY(_loc7_,_loc10_.tx,_loc10_.ty,Constants.PLAYER_SELF,false));
                  _loc9_.push(_loc11_);
                  _loc12_++;
                  if(_loc12_ >= 10)
                  {
                     _loc12_ = 0;
                     _loc13_ = 4;
                  }
                  _loc14_++;
               }
            }
         }
         _loc12_ = 0;
         _loc13_ = 0;
         _loc14_ = 1;
         for each(_loc18_ in _loc3_)
         {
            _loc7_ = _loc18_;
            _loc18_;
            if(_loc7_ > 0)
            {
               if(_loc14_ <= 20)
               {
                  _loc10_ = Base.Iso.encontrarTileProximaLibre(_loc5_.x - _loc13_,_loc5_.y - _loc12_ * 2,true);
                  _loc11_ = IsoUnit(MapInitializer.SpawnIdXY(_loc7_,_loc10_.tx,_loc10_.ty,Constants.PLAYER_ENEMY,false));
                  _loc8_.push(_loc11_);
                  _loc12_++;
                  if(_loc12_ >= 10)
                  {
                     _loc12_ = 0;
                     _loc13_ = 4;
                  }
                  _loc14_++;
               }
            }
         }
         _loc6_ = new TournamentIA(_loc8_,_loc9_,0,_loc5_.x,_loc5_.y);
      }
      
      public static function siegeTownHeavy(param1:int) : void
      {
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:Array = null;
         var _loc5_:Array = null;
         var _loc6_:* = 0;
         var _loc7_:int = 0;
         var _loc8_:StaticData = null;
         var _loc9_:Object = null;
         var _loc10_:int = 0;
         var _loc11_:IsoUnit = null;
         _loc2_ = 2;
         _loc3_ = 47;
         _loc4_ = new Array();
         if(Base.Player.iLevel >= Config.MIN_LEVEL_ATTACK_SIEGE_HEAVY_3)
         {
            _loc5_ = HeavySiegeCollectiveAI.SIEGE_HEAVY_3;
         }
         else if(Base.Player.iLevel >= Config.MIN_LEVEL_ATTACK_SIEGE_HEAVY_2)
         {
            _loc5_ = HeavySiegeCollectiveAI.SIEGE_HEAVY_2;
         }
         else
         {
            _loc5_ = HeavySiegeCollectiveAI.SIEGE_HEAVY_1;
         }
         _loc6_ = 0;
         for each(var _loc14_ in _loc5_)
         {
            _loc7_ = _loc14_;
            _loc14_;
            _loc8_ = StaticDataLibrary.api.getItem(_loc7_);
            _loc9_ = Base.Iso.encontrarTileProximaLibreRandom(_loc2_,_loc3_ + _loc6_ * 3);
            _loc10_ = _loc9_.ty * Config.EI_MAP_WIDTH + _loc9_.tx;
            _loc11_ = IsoUnit(Base.Main.addElement(_loc10_,_loc8_,false,false,Constants.PLAYER_ENEMY));
            _loc11_.PlayerID = Constants.PLAYER_NEUTRAL;
            _loc11_.iaIA.iCondition = IA.CONDITION_PASSIVE;
            _loc4_.push(_loc11_);
            _loc6_++;
         }
         HeavySiegeCollectiveAI.heavySiege = new HeavySiegeCollectiveAI(_loc4_,_loc2_,_loc3_,param1);
      }
      
      public static function checkSiegeHeavyPopup() : Boolean
      {
         if(Config.HEAVY_SIEGE && Base.Main.gameMode == Constants.GAME_MODE_NORMAL && Base.Gui.expolorationWorld == null && Base.Player.heavySiegeAttackTimestamp != 0 && Base.Main.clientTimestamp() - Base.Player.heavySiegeAttackTimestamp < Config.HEAVY_SIEGE_ATTACK_WAIT && HeavySiegeCollectiveAI.heavySiege != null && !HeavySiegeCollectiveAI.heavySiege.alreadyShowedPopup)
         {
            Base.PopUp.openPopupHeavySiege(true);
            return true;
         }
         return false;
      }
      
      public static function resetHeavySiege(param1:Boolean, param2:Boolean = false, param3:Array = null) : void
      {
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:Array = null;
         var _loc7_:int = 0;
         var _loc8_:Array = null;
         var _loc9_:int = 0;
         var _loc10_:Boolean = false;
         var _loc11_:String = null;
         var _loc12_:String = null;
         var _loc13_:Object = null;
         var _loc14_:StaticData = null;
         var _loc15_:BuildingReference = null;
         if(Base.Player.heavySiegeAttackTimestamp != 0)
         {
            _loc4_ = 0;
            if(param2)
            {
               _loc5_ = 0;
               _loc6_ = [HeavySiegeCollectiveAI.SIEGE_HEAVY_1,HeavySiegeCollectiveAI.SIEGE_HEAVY_2,HeavySiegeCollectiveAI.SIEGE_HEAVY_3];
               _loc7_ = 0;
               while(_loc7_ < _loc6_.length)
               {
                  _loc8_ = _loc6_[_loc7_];
                  _loc9_ = 0;
                  while(_loc9_ < param3.length)
                  {
                     _loc10_ = true;
                     if(!Utils.inArray((param3[_loc9_] as IsoUnit).iID,_loc8_))
                     {
                        _loc10_ = false;
                     }
                     if(!_loc10_)
                     {
                        break;
                     }
                     _loc9_++;
                  }
                  if(_loc10_)
                  {
                     _loc5_ = _loc7_ + 1;
                     break;
                  }
                  _loc7_++;
               }
               if(_loc5_ == 1)
               {
                  _loc4_ = HeavySiegeCollectiveAI.SIEGE_HEAVY_1_DRAGGY;
               }
               else if(_loc5_ == 2)
               {
                  _loc4_ = HeavySiegeCollectiveAI.SIEGE_HEAVY_2_DRAGGY;
               }
               else if(_loc5_ == 3)
               {
                  _loc4_ = HeavySiegeCollectiveAI.SIEGE_HEAVY_3_DRAGGY;
               }
            }
            Base.Player.heavySiegeAttackTimestamp = 0;
            Base.Player.heavySiegePeriodTimestamp = Base.Main.clientTimestamp();
            Base.Commands.addCommand({
               "cmd":Constants.CMD_RESET_HEAVY_SIEGE,
               "args":[param1 ? 1 : 0,_loc4_]
            });
            if(param1 || param2)
            {
               Base.Commands.sendCommands();
            }
            if(param2 && _loc4_ > 0)
            {
               _loc11_ = Language.getLiteral(Language.HEAVY_SIEGE_POPUP_PRESENT_TITLE);
               _loc12_ = Language.getLiteral(Language.HEAVY_SIEGE_POPUP_PRESENT_TEXT);
               _loc13_ = new Object();
               _loc13_[_loc4_] = 1;
               Base.PopUp.openPopupRewardsGeneric(_loc11_,_loc12_,0,PopupRewardsGeneric.REWARD_TYPE_NONE,_loc13_);
               _loc14_ = StaticDataLibrary.api.getItem(_loc4_);
               _loc15_ = new BuildingReference(_loc14_);
               Base.Main.storeItem(_loc15_,false,false,false);
            }
         }
      }
      
      public static function customQuestFirstSpawn(param1:Array) : void
      {
         if(param1.length == 1)
         {
            if(Quest.currentQuest is CustomQuest)
            {
               CustomQuest(Quest.currentQuest).doFirstSpawn();
            }
            else
            {
               Tracing.Trace("Not a CustomQuest class");
            }
         }
         else
         {
            Tracing.Trace("usage: cqFirstSpawn help (Shows this help)");
            Tracing.Trace("usage: cqFirstSpawn (with no arguments)");
         }
      }
      
      public static function loadNextQuest(param1:MouseEvent) : void
      {
         Base.Main.currentQuestProperties = null;
         Base.Main.currentQuestId = (Base.Main.currentQuestId + 1) % Config.NUM_QUESTS;
         spawnInit();
      }
      
      public static function spawnQuestInMap(param1:int) : void
      {
         switch(param1)
         {
            case QuestsInMap.PRINCESS_VILLAGE:
               QuestsInMap.spawnPrincessVillage();
               break;
            case QuestsInMap.GOKU_ARCHERS:
               QuestsInMap.spawnQuestGokuArchers();
               break;
            case QuestsInMap.KIDNAPPED_UNITS:
               QuestsInMap.spawnQuestKidnappedUnits();
               break;
            case QuestsInMap.TREASURE_VILLAGE:
               QuestsInMap.spawnTreasureVillage();
               break;
            case QuestsInMap.PRISONERS_VILLAGE:
               QuestsInMap.spawnPrisonersVillage();
               break;
            case QuestsInMap.REBEL_TROLL:
               QuestsInMap.spawnQuestRebelTroll();
               break;
            case QuestsInMap.PRINCE_ARTHUR:
               QuestsInMap.spawnQuestPrinceArthur();
               break;
            case QuestsInMap.C_QUEST_1:
               Quest.setMapQuest(QuestsInMap.C_QUEST_1);
               Quest.prepareInit();
               break;
            case QuestsInMap.KASPAR_2:
               QuestsInMap.spawnQuestKaspar2();
               break;
            case QuestsInMap.C_QUEST_3:
               Quest.setMapQuest(QuestsInMap.C_QUEST_3);
               Quest.prepareInit();
               break;
            case QuestsInMap.KASPAR_4:
               QuestsInMap.spawnQuestKaspar4();
               break;
            case QuestsInMap.C_QUEST_5:
               Quest.setMapQuest(QuestsInMap.C_QUEST_5);
               Quest.prepareInit();
               break;
            case QuestsInMap.KASPAR_6:
               QuestsInMap.spawnQuestKaspar6();
               break;
            case QuestsInMap.C_QUEST_7:
               Quest.setMapQuest(QuestsInMap.C_QUEST_7);
               Quest.prepareInit();
               break;
            case QuestsInMap.C_QUEST_FIREWORKS:
               Quest.setMapQuest(QuestsInMap.C_QUEST_FIREWORKS);
               Quest.prepareInit();
               break;
            case QuestsInMap.C_QUEST_GOLDEN_GOLEM:
               Quest.setMapQuest(QuestsInMap.C_QUEST_GOLDEN_GOLEM);
               Base.Main.currentQuestId = QuestsInMap.C_QUEST_GOLDEN_GOLEM;
               Quest.prepareInit();
               break;
            case QuestsInMap.C_QUEST_BLACK_YETI:
               Quest.setMapQuest(QuestsInMap.C_QUEST_BLACK_YETI);
               Base.Main.currentQuestId = QuestsInMap.C_QUEST_BLACK_YETI;
               Quest.prepareInit();
               break;
            case QuestsInMap.C_QUEST_GIANT_VYPER:
               Quest.setMapQuest(QuestsInMap.C_QUEST_GIANT_VYPER);
               Base.Main.currentQuestId = QuestsInMap.C_QUEST_GIANT_VYPER;
               Quest.prepareInit();
               break;
            case QuestsInMap.C_QUEST_VIKING_BEER:
               Quest.setMapQuest(QuestsInMap.C_QUEST_VIKING_BEER);
               Quest.prepareInit();
               break;
            case QuestsInMap.C_QUEST_THE_MUMMY:
               Quest.setMapQuest(QuestsInMap.C_QUEST_THE_MUMMY);
               Base.Main.currentQuestId = QuestsInMap.C_QUEST_THE_MUMMY;
               Quest.prepareInit();
               break;
            case QuestsInMap.C_QUEST_AZTEC_ALTAR:
               Quest.setMapQuest(QuestsInMap.C_QUEST_AZTEC_ALTAR);
               Base.Main.currentQuestId = QuestsInMap.C_QUEST_AZTEC_ALTAR;
               Quest.prepareInit();
               break;
            case QuestsInMap.C_QUEST_ELFOS_ARBOL:
               Quest.setMapQuest(QuestsInMap.C_QUEST_ELFOS_ARBOL);
               Base.Main.currentQuestId = QuestsInMap.C_QUEST_ELFOS_ARBOL;
               Quest.prepareInit();
               break;
            case QuestsInMap.C_QUEST_AZTEC_DRILLER:
               Quest.setMapQuest(QuestsInMap.C_QUEST_AZTEC_DRILLER);
               Base.Main.currentQuestId = QuestsInMap.C_QUEST_AZTEC_DRILLER;
               Quest.prepareInit();
               break;
            case QuestsInMap.C_QUEST_CHINOS_DRAGON:
               Quest.setMapQuest(QuestsInMap.C_QUEST_CHINOS_DRAGON);
               Base.Main.currentQuestId = QuestsInMap.C_QUEST_CHINOS_DRAGON;
               Quest.prepareInit();
               break;
            case QuestsInMap.C_QUEST_NEPTUNO_CLEOPATRA:
               Quest.setMapQuest(QuestsInMap.C_QUEST_NEPTUNO_CLEOPATRA);
               Base.Main.currentQuestId = QuestsInMap.C_QUEST_NEPTUNO_CLEOPATRA;
               Quest.prepareInit();
               break;
            case QuestsInMap.C_QUEST_ELFOS_ENT:
               Quest.setMapQuest(QuestsInMap.C_QUEST_ELFOS_ENT);
               Base.Main.currentQuestId = QuestsInMap.C_QUEST_ELFOS_ENT;
               Quest.prepareInit();
               break;
            case QuestsInMap.C_QUEST_TESORO_ATLANTE:
               Quest.setMapQuest(QuestsInMap.C_QUEST_TESORO_ATLANTE);
               Base.Main.currentQuestId = QuestsInMap.C_QUEST_TESORO_ATLANTE;
               Quest.prepareInit();
               break;
            case QuestsInMap.C_QUEST_BALROG:
               Quest.setMapQuest(QuestsInMap.C_QUEST_BALROG);
               Base.Main.currentQuestId = QuestsInMap.C_QUEST_BALROG;
               Quest.prepareInit();
               break;
            case QuestsInMap.C_QUEST_DEMON_PORTALS:
               Quest.setMapQuest(QuestsInMap.C_QUEST_DEMON_PORTALS);
               Base.Main.currentQuestId = QuestsInMap.C_QUEST_DEMON_PORTALS;
               Quest.prepareInit();
               break;
            case QuestsInMap.C_QUEST_MAGOSCORRUPTOS:
               Quest.setMapQuest(QuestsInMap.C_QUEST_MAGOSCORRUPTOS);
               Base.Main.currentQuestId = QuestsInMap.C_QUEST_MAGOSCORRUPTOS;
               Quest.prepareInit();
               break;
            default:
               QuestsInMap.spawnTreasureVillage();
         }
      }
      
      public static function addEventListener(param1:String, param2:Function, param3:Boolean = false, param4:int = 0, param5:Boolean = false) : void
      {
         dispatcher.addEventListener(param1,param2,param3,param4,param5);
      }
      
      public static function dispatchEvent(param1:Event) : Boolean
      {
         return dispatcher.dispatchEvent(param1);
      }
      
      public static function hasEventListener(param1:String) : Boolean
      {
         return dispatcher.hasEventListener(param1);
      }
      
      public static function removeEventListener(param1:String, param2:Function, param3:Boolean = false) : void
      {
         dispatcher.removeEventListener(param1,param2,param3);
      }
      
      public static function willTrigger(param1:String) : Boolean
      {
         return dispatcher.willTrigger(param1);
      }
   }
}

namespace namespace1 = "_-5K";
