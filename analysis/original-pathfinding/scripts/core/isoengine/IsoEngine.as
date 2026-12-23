package core.isoengine
{
   import GUI.AdminPanel;
   import battle.Speech;
   import com.socialpoint.debug.*;
   import core.*;
   import core.isoengine.delegates.AbstractDelegate;
   import core.isoengine.isounits.IsoAngelicalSuperHealer;
   import core.isoengine.isounits.IsoAntimatterGolem;
   import core.isoengine.isounits.IsoArcangel;
   import core.isoengine.isounits.IsoAres;
   import core.isoengine.isounits.IsoBahamutPaladin;
   import core.isoengine.isounits.IsoBahamutSupreme;
   import core.isoengine.isounits.IsoBigLure;
   import core.isoengine.isounits.IsoBlackBahamutDragon;
   import core.isoengine.isounits.IsoBlackDragon;
   import core.isoengine.isounits.IsoBlackEpicDragon;
   import core.isoengine.isounits.IsoCaesarGladiator;
   import core.isoengine.isounits.IsoCelestialDragon;
   import core.isoengine.isounits.IsoChamaleon;
   import core.isoengine.isounits.IsoChariotGladiator;
   import core.isoengine.isounits.IsoChimera;
   import core.isoengine.isounits.IsoColossusElementalWater;
   import core.isoengine.isounits.IsoColossusFire;
   import core.isoengine.isounits.IsoColossusForest;
   import core.isoengine.isounits.IsoColossusGenesisEarth;
   import core.isoengine.isounits.IsoColossusHeaven;
   import core.isoengine.isounits.IsoConan;
   import core.isoengine.isounits.IsoCrystalDragon;
   import core.isoengine.isounits.IsoDoubleHeadDragon;
   import core.isoengine.isounits.IsoDoubleHeadDragon2;
   import core.isoengine.isounits.IsoDragonHunter;
   import core.isoengine.isounits.IsoDragonHunter2;
   import core.isoengine.isounits.IsoDualGodsDragon;
   import core.isoengine.isounits.IsoEgyptianDragon;
   import core.isoengine.isounits.IsoElectricBahamutDragon;
   import core.isoengine.isounits.IsoElectricEpicDragon;
   import core.isoengine.isounits.IsoElfBullRiderDelegate;
   import core.isoengine.isounits.IsoElfSilverPaladin;
   import core.isoengine.isounits.IsoEnt;
   import core.isoengine.isounits.IsoExtremeBullDragon;
   import core.isoengine.isounits.IsoExtremeElectricDragon;
   import core.isoengine.isounits.IsoExtremeFireDragon;
   import core.isoengine.isounits.IsoExtremeForestDragon;
   import core.isoengine.isounits.IsoExtremeFrostDragon;
   import core.isoengine.isounits.IsoExtremeGoldenDragon;
   import core.isoengine.isounits.IsoExtremeSoulDragon;
   import core.isoengine.isounits.IsoExtremeWindDragon;
   import core.isoengine.isounits.IsoFireSoulEater;
   import core.isoengine.isounits.IsoFourWingDragon;
   import core.isoengine.isounits.IsoFrostFireDragonDelegate;
   import core.isoengine.isounits.IsoFuriousBullDragon;
   import core.isoengine.isounits.IsoFuriousRedDragon;
   import core.isoengine.isounits.IsoGalaxyDragon;
   import core.isoengine.isounits.IsoGodElementalEarth;
   import core.isoengine.isounits.IsoGodElementalEvil;
   import core.isoengine.isounits.IsoGodElementalForest;
   import core.isoengine.isounits.IsoGodElementalRed;
   import core.isoengine.isounits.IsoGodElementalSoul;
   import core.isoengine.isounits.IsoGodElementalWater;
   import core.isoengine.isounits.IsoGodGenesisIce;
   import core.isoengine.isounits.IsoGodGenesisIron;
   import core.isoengine.isounits.IsoGodGenesisShadow;
   import core.isoengine.isounits.IsoGodGenesisWind;
   import core.isoengine.isounits.IsoGodPoseidon;
   import core.isoengine.isounits.IsoGodZeus;
   import core.isoengine.isounits.IsoGoldenBahamutDragon;
   import core.isoengine.isounits.IsoGoldenDragon;
   import core.isoengine.isounits.IsoGoldenDynastyDragon;
   import core.isoengine.isounits.IsoGoldenEpicDragon;
   import core.isoengine.isounits.IsoGoldenPaladin;
   import core.isoengine.isounits.IsoGreaterDemon;
   import core.isoengine.isounits.IsoGreenBahamutDragon;
   import core.isoengine.isounits.IsoHades;
   import core.isoengine.isounits.IsoHeaven;
   import core.isoengine.isounits.IsoHefesto;
   import core.isoengine.isounits.IsoHellDragon;
   import core.isoengine.isounits.IsoInfernalDragon;
   import core.isoengine.isounits.IsoInfraworldCollosus;
   import core.isoengine.isounits.IsoInvisibleKiller;
   import core.isoengine.isounits.IsoJewelEpicDragon;
   import core.isoengine.isounits.IsoLeonidas;
   import core.isoengine.isounits.IsoLightDragon;
   import core.isoengine.isounits.IsoLightingDragon;
   import core.isoengine.isounits.IsoManticora;
   import core.isoengine.isounits.IsoMedievalEtherMessiah;
   import core.isoengine.isounits.IsoMedievalGoldenSlayer;
   import core.isoengine.isounits.IsoMedievalSamurai;
   import core.isoengine.isounits.IsoMinotaurGladiator;
   import core.isoengine.isounits.IsoMonsterGladiator;
   import core.isoengine.isounits.IsoMonsterHunter;
   import core.isoengine.isounits.IsoMotherMonster;
   import core.isoengine.isounits.IsoMuerte;
   import core.isoengine.isounits.IsoMummy;
   import core.isoengine.isounits.IsoNecroDragon;
   import core.isoengine.isounits.IsoNeonEpicDragon;
   import core.isoengine.isounits.IsoNeptune;
   import core.isoengine.isounits.IsoOrcBoomerang;
   import core.isoengine.isounits.IsoOrcSpectrum;
   import core.isoengine.isounits.IsoPriestGladiator;
   import core.isoengine.isounits.IsoPunk;
   import core.isoengine.isounits.IsoRainbowDragon;
   import core.isoengine.isounits.IsoRedBahamutDragon;
   import core.isoengine.isounits.IsoRedHotEpicDragon;
   import core.isoengine.isounits.IsoRhodasColossus;
   import core.isoengine.isounits.IsoRubiesDragon;
   import core.isoengine.isounits.IsoSamurai;
   import core.isoengine.isounits.IsoScarabRider;
   import core.isoengine.isounits.IsoShogunEpicDragon;
   import core.isoengine.isounits.IsoSkullEpicDragon;
   import core.isoengine.isounits.IsoSkyBahamutDragon;
   import core.isoengine.isounits.IsoSnakeDragon;
   import core.isoengine.isounits.IsoSnakeDragonElec;
   import core.isoengine.isounits.IsoSpikySpider;
   import core.isoengine.isounits.IsoStarDragon;
   import core.isoengine.isounits.IsoSunDragon;
   import core.isoengine.isounits.IsoSwapMonster;
   import core.isoengine.isounits.IsoTaijiEpicDragon;
   import core.isoengine.isounits.IsoThreeHeadElementalDragon;
   import core.isoengine.isounits.IsoThreeHeadedDragon;
   import core.isoengine.isounits.IsoVulcanoDragon;
   import core.statics.*;
   import flash.events.EventDispatcher;
   import flash.utils.Dictionary;
   import managers.*;
   import quest.CustomQuest;
   import quest.Quest;
   import quest.QuestInterface;
   
   public class IsoEngine extends EventDispatcher
   {
      
      public static const BUILDING_MOVED:String = "building_moved";
      
      public static const ALL_TROLLS_DEFEATED:String = "all_trolls_defeated";
      
      public static const CUSTOM_QUEST_FINISHED:String = "custom_quest_finished";
      
      public static const MILL_TIME_SELECTED:String = "mill_time_selected";
      
      public static const POPUP_OPENED:String = "popup_opened";
      
      public static const PLAYER_STATS_MODIFIED:String = "player_stats_modified";
      
      public static const DAILY_BONUS:String = "daily_bonus";
      
      public static const ASSAULT_END:String = "assault_end";
      
      public static const SPY_END:String = "spy_end";
      
      public static const DEFENSIVE_STRATEGY_SET:String = "defensive_strategy_set";
      
      public static const MARKET_TRADE:String = "market_trade";
      
      public static const ITEM_STORED:String = "item_stored";
      
      public static const QUEST_END:String = "quest_end";
      
      public static const SOCIAL_BUILDING_OPENED:String = "social_building_opened";
      
      public static const UNIT_PUSHED:String = "unit_pushed";
      
      public static const QUEST_IN_MAP_FINISHED:String = "quest_in_map_finished";
      
      public static const BUILDING_REPAIRED:String = "building_repaired";
      
      public static const NEIGHBOUR_BUILDING_ASSISTED:String = "neighbour_building_assisted";
      
      public static const UNIT_TRAINED:String = "unit_trained";
      
      public static const PLACE_STORED_ITEM:String = "place_stored_item";
      
      public static const UNIT_SACRIFIED:String = "unit_sacrified";
      
      public var vIsoElements:Vector.<IsoElement>;
      
      public var iNumElements:int;
      
      public var vUpdatableElements:Vector.<IsoElement>;
      
      public var arPlayerUnits:Array;
      
      public var arAdditionalPopulation:Array;
      
      public var arPlayerIsoFightingElements:Array;
      
      public var arEnemyIsoFightingElements:Array;
      
      public var dTotalPlayerUnits:Dictionary;
      
      public var bboxPlayers:BBox;
      
      public var vPlayerPopulationBuildings:Vector.<IsoBuilding>;
      
      public var uiGameFrame:uint;
      
      public var iCurrentElement:int;
      
      public var eCurrentElement:IsoElement;
      
      public var iLastIsoID:int;
      
      public var eTownHall:IsoBuilding;
      
      public var eBlacksmith:IsoBuilding;
      
      public var eUniversity:IsoBuilding;
      
      public var eAltar:IsoBuilding;
      
      public var eGraveyard:IsoBuilding;
      
      public var eUnitGraveyard:IsoBuilding;
      
      public var eMonsterNest:IsoBuilding;
      
      public var eDragonNest:IsoBuilding;
      
      public var eInvocationBahamutSupremeTemple:IsoBuilding;
      
      public var eDragonRiderTraining:IsoBuilding;
      
      public var eDragonTaming:IsoBuilding;
      
      public var eMarket:IsoBuilding;
      
      public var eAllyMarket:IsoBuilding;
      
      public var eEagles:IsoBuilding;
      
      public var eRefuge:IsoBuilding;
      
      public var eRelic:IsoBuilding;
      
      public var eSurvivalArena:IsoBuilding;
      
      public var eFitness:IsoBuilding;
      
      public var eMinery:IsoBuilding;
      
      public var eForestry:IsoBuilding;
      
      public var eDock:IsoBuilding;
      
      public var eZeppelinTower:IsoBuilding;
      
      public var eLeadershipStatue:IsoBuilding;
      
      public var iAttacksRealitzats:int;
      
      public var eTreasureChest:IsoBuilding;
      
      public var arTreasureElements:Array;
      
      public var arTreasureActivators:Array;
      
      public var numBattleUnits:int;
      
      public var dUnitLimits:Dictionary;
      
      public var iVillagerSpeed:int;
      
      public var iVillagerQueue:int;
      
      public var sVillagerName:String;
      
      public var vBoss:Vector.<IsoUnit>;
      
      public var eExplorationVehicle:IsoUnit;
      
      public function IsoEngine()
      {
         super();
         AdminPanel.addCommand("zonaLibre",this.cmdZonaLibre);
         this.vIsoElements = new Vector.<IsoElement>();
         this.vUpdatableElements = new Vector.<IsoElement>();
         this.arPlayerUnits = new Array();
         this.arPlayerIsoFightingElements = new Array();
         this.arEnemyIsoFightingElements = new Array();
         this.arTreasureElements = new Array();
         this.arTreasureActivators = new Array();
         this.arAdditionalPopulation = new Array();
         this.vPlayerPopulationBuildings = new Vector.<IsoBuilding>();
         this.iNumElements = 0;
         this.uiGameFrame = 0;
         this.iLastIsoID = 0;
         this.eTownHall = null;
         this.eBlacksmith = null;
         this.eUniversity = null;
         this.eEagles = null;
         this.eAltar = null;
         this.eGraveyard = null;
         this.eTreasureChest = null;
         this.eMarket = null;
         this.eAllyMarket = null;
         this.eFitness = null;
         this.eMinery = null;
         this.eForestry = null;
         this.eDock = null;
         this.eZeppelinTower = null;
         this.eLeadershipStatue = null;
         this.vBoss = new Vector.<IsoUnit>();
         this.eRelic = null;
         this.numBattleUnits = 0;
         this.iVillagerSpeed = 3;
         this.iVillagerQueue = 1;
         this.sVillagerName = "";
         Speech.Init();
         this.bboxPlayers = new BBox();
      }
      
      public function reset() : void
      {
         this.vIsoElements.splice(0,this.vIsoElements.length);
         this.vUpdatableElements.splice(0,this.vUpdatableElements.length);
         this.vPlayerPopulationBuildings.splice(0,this.vPlayerPopulationBuildings.length);
         this.arPlayerUnits.splice(0,this.arPlayerUnits.length);
         this.arTreasureElements.splice(0,this.arTreasureElements.length);
         this.arTreasureActivators.splice(0,this.arTreasureActivators.length);
         this.arPlayerIsoFightingElements.splice(0,this.arPlayerIsoFightingElements.length);
         this.arEnemyIsoFightingElements.splice(0,this.arEnemyIsoFightingElements.length);
         this.arAdditionalPopulation.splice(0,this.arAdditionalPopulation.length);
         this.eTownHall = null;
         this.eBlacksmith = null;
         this.eUniversity = null;
         this.eMarket = null;
         this.eAllyMarket = null;
         this.eAltar = null;
         this.eRefuge = null;
         this.eGraveyard = null;
         this.eFitness = null;
         this.eMinery = null;
         this.eForestry = null;
         this.eTreasureChest = null;
         this.eLeadershipStatue = null;
         this.eRelic = null;
      }
      
      public function checkUnitLimit(param1:int) : Boolean
      {
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:IsoFightingElement = null;
         var _loc2_:int = StaticDataLibrary.api.getItem(param1).units_limit;
         if(_loc2_ == 0)
         {
            return true;
         }
         _loc3_ = this.countPlayerElementsById([param1]);
         if(_loc3_ >= _loc2_)
         {
            return false;
         }
         return true;
      }
      
      public function Update() : void
      {
         var _loc1_:IsoElement = null;
         var _loc2_:int = 0;
         var _loc3_:QuestInterface = null;
         for each(_loc1_ in this.vUpdatableElements)
         {
            _loc1_.Update(this.uiGameFrame);
         }
         if(this.uiGameFrame % 50 == 0 && Base.Main.bMapInitialized && Base.Iso.eTreasureChest != null && Base.Iso.eTreasureChest.activation == 0 && Base.Main.gameMode == Constants.GAME_MODE_NORMAL)
         {
            _loc2_ = this.countTrolls();
            if(_loc2_ <= 0)
            {
               Base.Gui.countdownTimerOgres.setTextOgres(0);
               _loc3_ = Quest.currentQuest;
               if(Quest.currentQuest == null || !Quest.currentQuest is CustomQuest)
               {
                  Base.Main.allTrollsDefeated();
               }
            }
            else
            {
               Base.Gui.countdownTimerOgres.setTextOgres(_loc2_);
            }
         }
         if(this.uiGameFrame % 70 == 0 && Base.Main.gameMode == Constants.GAME_MODE_NORMAL)
         {
            this.amOverattacked();
         }
         if(this.uiGameFrame % 85 == 0)
         {
            Base.Iso.bboxPlayers = MapInitializer.calcularBBox(Base.Iso.arPlayerUnits);
         }
         ++this.uiGameFrame;
      }
      
      public function amOverattacked() : void
      {
         var _loc1_:IsoFightingElement = null;
         var _loc2_:Number = NaN;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         var _loc7_:int = 0;
         var _loc8_:Boolean = false;
         var _loc3_:Array = Base.Iso.arEnemyIsoFightingElements;
         _loc8_ = false;
         _loc6_ = 0;
         _loc7_ = 0;
         _loc5_ = int(_loc3_.length);
         _loc4_ = 0;
         while(_loc4_ < _loc5_)
         {
            _loc1_ = _loc3_[_loc4_];
            if(_loc1_.bAttacking)
            {
               _loc7_++;
               if(!(_loc1_ is IsoUnit && IsoUnit(_loc1_).iaIA.ciaCollectiveIA != null))
               {
                  if(++_loc6_ >= Base.Iso.numBattleUnits * Config.THRESHOLD_OVERATTACKED)
                  {
                     _loc8_ = true;
                  }
               }
            }
            _loc4_++;
         }
         if(_loc7_ == 0 && Base.Main.gameMode == Constants.GAME_MODE_NORMAL)
         {
            if(Base.Player.currentRace == Constants.FACTION_TROLL)
            {
               Base.Sound.startBGMusic(SoundManager.MUSIC_TROLL);
            }
            else
            {
               Base.Sound.startBGMusic(SoundManager.MUSIC_MAP);
            }
         }
         if(_loc8_)
         {
            MapInitializer.trollsBack();
         }
      }
      
      public function addElement(param1:IsoElement, param2:Boolean = true) : int
      {
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:Object = null;
         _loc3_ = -1;
         if(param1 != null)
         {
            if(param1.buildingReference != null && IsoElement.isExpandableLand(param1.buildingReference.building.id))
            {
               return -1;
            }
            _loc3_ = this.GetNewIsoID();
            this.vIsoElements.push(param1);
            if(param1 is IsoFightingElement)
            {
               if(param1.PlayerID == Constants.PLAYER_SELF)
               {
                  this.arPlayerIsoFightingElements.push(param1);
                  if(param1 is IsoUnit)
                  {
                     this.arPlayerUnits.push(param1);
                     if(param1.buildingReference.building.id == Constants.ID_UNIT_SHIP || param1.buildingReference.building.id == Constants.ID_UNIT_BOAT || param1.buildingReference.building.id == Constants.ID_UNIT_EAGLE || param1.buildingReference.building.id == Constants.ID_UNIT_ZEPPELIN)
                     {
                        this.eExplorationVehicle = IsoUnit(param1);
                     }
                  }
                  if(param1.buildingReference.building.attack > 0 && param1.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_PEASANT)
                  {
                     ++this.numBattleUnits;
                  }
               }
               else if(param1.PlayerID == Constants.PLAYER_ENEMY)
               {
                  this.arEnemyIsoFightingElements.push(param1);
               }
               if(param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_BOSS)
               {
                  this.vBoss.push(IsoUnit(param1));
               }
            }
            if(param1.PlayerID == Constants.PLAYER_SELF)
            {
               if(param1 is IsoBuilding && ((param1 as IsoBuilding).uiPopulationGranted > 0 || (param1 as IsoBuilding).iUnitCapacity > 0))
               {
                  if(param1.buildingReference.building.category_id == Constants.CAT_WONDER)
                  {
                     this.arAdditionalPopulation.push(param1);
                  }
                  this.vPlayerPopulationBuildings.push(param1);
                  Base.Player.updatePopulation();
                  if(param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_TOWNHALL)
                  {
                     this.eTownHall = param1 as IsoBuilding;
                     this.updateVillagersAbilities();
                  }
                  else if(param1.buildingReference.building.id == Constants.ID_BUILDING_REFUGE_SMALL)
                  {
                     this.eRefuge = param1 as IsoBuilding;
                  }
                  else if(param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_RELIC)
                  {
                     this.eRelic = param1 as IsoBuilding;
                  }
               }
               else if(param1.buildingReference.building.id == Constants.ID_BUILDING_HEROES_ALTAR)
               {
                  this.eAltar = param1 as IsoBuilding;
               }
               else if(param1.buildingReference.building.id == Constants.ID_BUILDING_HEROES_GRAVEYARD)
               {
                  this.eGraveyard = param1 as IsoBuilding;
               }
               else if(param1.buildingReference.building.id == Constants.ID_BUILDING_GRAVEYARD)
               {
                  this.eUnitGraveyard = param1 as IsoBuilding;
               }
               else if(param1.buildingReference.building.id == Constants.ID_BUILDING_WONDER_SOCIAL)
               {
                  this.arAdditionalPopulation.push(param1);
               }
               else if(param1.buildingReference.building.id == Constants.ID_BUILDING_DRAGON_NEST)
               {
                  this.eDragonNest = param1 as IsoBuilding;
               }
               else if(param1.buildingReference.building.id == Constants.ID_BUILDING_MONSTERS_NEST)
               {
                  this.eMonsterNest = param1 as IsoBuilding;
               }
               else if(Base.Main.gameMode == Constants.GAME_MODE_NORMAL)
               {
                  switch(param1.buildingReference.building.subcat_functional)
                  {
                     case Constants.SUBCATFUNC_BUILDING_BLACKSMITH:
                        this.eBlacksmith = IsoBuilding(param1);
                        break;
                     case Constants.SUBCATFUNC_BUILDING_UNIVERSITY:
                        this.eUniversity = IsoBuilding(param1);
                        break;
                     case Constants.SUBCATFUNC_BUILDING_MARKET:
                        if(param1.buildingReference.building.id == Constants.ID_BUILDING_MARKET_ALLIES || param1.buildingReference.building.id == Constants.ID_BUILDING_TROLL_MARKET_ALLIES)
                        {
                           this.eAllyMarket = IsoBuilding(param1);
                           if(Base.Main.resourceAlliesMarket == "n")
                           {
                              this.eAllyMarket.activation = 0;
                              this.eAllyMarket.collected_at = 0;
                           }
                        }
                        else
                        {
                           this.eMarket = IsoBuilding(param1);
                        }
                        break;
                     case Constants.SUBCATFUNC_BUILDING_EAGLE:
                        this.eEagles = IsoBuilding(param1);
                  }
                  switch(param1.buildingReference.building.id)
                  {
                     case Constants.ID_BUILDING_FITNESS:
                     case Constants.ID_BUILDING_TROLL_COLISEUM:
                        this.eFitness = IsoBuilding(param1);
                        this.updateVillagersAbilities();
                        break;
                     case Constants.ID_BUILDING_MINERY:
                        this.eMinery = IsoBuilding(param1);
                        break;
                     case Constants.ID_BUILDING_FORESTRY:
                        this.eForestry = IsoBuilding(param1);
                        break;
                     case Constants.ID_BUILDING_DOCK:
                     case Constants.ID_BUILDING_TROLL_HARBOUR:
                        this.eDock = IsoBuilding(param1);
                        break;
                     case Constants.ID_BUILDING_TROLL_ZEPPELIN:
                     case Constants.ID_BUILDING_ZEPPELIN_TOWER:
                        this.eZeppelinTower = IsoBuilding(param1);
                        break;
                     case Constants.ID_BUILDING_LEADERSHIPSTATUE:
                        this.eLeadershipStatue = IsoBuilding(param1);
                  }
                  Base.Main.numAttacks = Base.Iso.getNumAttacks();
               }
               if(param1 is IsoUnit || (!param1 is IsoBuilding || param1.buildingReference.building.population > 0))
               {
                  Base.Player.updatePopulation();
               }
            }
            else if(param1.PlayerID == Constants.PLAYER_ENEMY)
            {
               if(param1 is IsoBuilding && ((param1 as IsoBuilding).uiPopulationGranted > 0 || (param1 as IsoBuilding).iUnitCapacity > 0))
               {
                  if(param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_TOWNHALL)
                  {
                     this.eTownHall = param1 as IsoBuilding;
                  }
               }
            }
            if(param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_TREASURE)
            {
               this.arTreasureElements.push(param1);
               this.eTreasureChest = IsoBuilding(param1);
            }
            if(param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_ACTIVATOR)
            {
               this.arTreasureActivators.push(param1);
            }
            if((param1 is IsoUnit || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_HEALING || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_CASTLE || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_TOWER || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_DRAGONKILLER || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_TOWNHALL) && param1.buildingReference.building.id != Constants.ID_BUILDING_TOWNHALL_1)
            {
               this.vUpdatableElements.push(param1);
            }
            ++this.iNumElements;
         }
         param1.iIsoID = _loc3_;
         if(!Utils.inArray(param1.buildingReference.building.id,Base.Player.privateState.achievedUnits) && Base.Player.publishActions && param1.buildingReference.building.achievement == "1" && Base.Main.gameMode == Constants.GAME_MODE_NORMAL && param1.PlayerID == Constants.PLAYER_SELF)
         {
            Base.Commands.addCommand({
               "cmd":Constants.CMD_RT_PUBLISH_ACHIEVEMENT_UNIT,
               "args":[param1.buildingReference.building.id]
            },true);
            if(!(Base.Player.privateState.achievedUnits is Array))
            {
               _loc6_ = Base.Player.privateState;
               _loc6_.achievedUnits = new Array();
               Base.Player.updatePrivateState(_loc6_);
            }
            _loc6_ = null;
            _loc6_ = Base.Player.privateState;
            _loc6_.achievedUnits.push(param1.buildingReference.building.id);
            Base.Player.updatePrivateState(_loc6_);
         }
         if(Base.Main.bMapInitialized && Base.Main.gameMode == Constants.GAME_MODE_NORMAL && param2)
         {
            if(param1.PlayerID == Constants.PLAYER_SELF && param1 is IsoUnit && Base.UnitCollections.unitsThatCount[param1.buildingReference.building.id] != null)
            {
               Base.UnitCollections.addUnit(param1.buildingReference.building.id);
            }
         }
         if(param1 is IsoBuilding && param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_DOMES)
         {
            DomeManager.addDome(IsoBuilding(param1));
         }
         if(param1 is IsoBuilding && param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_TOWER)
         {
            DomeManager.evalTowerPosition(IsoBuilding(param1));
         }
         return _loc3_;
      }
      
      public function getBossByIA(param1:Class) : IsoUnit
      {
         var _loc2_:IsoUnit = null;
         for each(_loc2_ in this.vBoss)
         {
            if(_loc2_.iaIA is param1)
            {
               return _loc2_;
            }
         }
         return null;
      }
      
      public function getAllBossesByIA(param1:Class) : Vector.<IsoUnit>
      {
         var _loc2_:Vector.<IsoUnit> = new Vector.<IsoUnit>();
         var _loc3_:IsoUnit = null;
         for each(_loc3_ in this.vBoss)
         {
            if(_loc3_.iaIA is param1)
            {
               _loc2_.push(_loc3_);
            }
         }
         return _loc2_;
      }
      
      public function alliesPresent() : Boolean
      {
         var _loc2_:IsoElement = null;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc1_:Boolean = false;
         _loc4_ = int(this.arPlayerUnits.length);
         _loc3_ = 0;
         while(_loc3_ < _loc4_)
         {
            _loc2_ = this.arPlayerUnits[_loc3_];
            if(_loc2_.iID == Constants.ID_UNIT_ALLIANCE_KNIGHT)
            {
               _loc1_ = true;
               break;
            }
            _loc3_++;
         }
         return _loc1_;
      }
      
      public function checkOpenDock() : void
      {
         var _loc1_:Object = null;
         var _loc3_:uint = 0;
         var _loc2_:StaticData = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_DOCK);
         if(Base.Iso.eTreasureChest == null || Base.Iso.eTreasureChest.iID != Constants.ID_BUILDING_PRISONER_PRINCESS)
         {
            if(this.eDock == null && !Base.Main.existsGift(new StoreObject(_loc2_)))
            {
               _loc1_ = Base.Iso.encontrarZonaProximaLibre(59,59,3,3,Config.EI_MAP_WIDTH);
               if(_loc1_.encontrado)
               {
                  _loc2_ = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_DOCK);
                  this.eDock = Base.Main.addElement(_loc1_.ty * Config.EI_MAP_WIDTH + _loc1_.tx,_loc2_,false,false) as IsoBuilding;
                  MapInitializer.buyElementNoResources(this.eDock);
               }
            }
            if(this.eDock != null && Base.Main.IsBeingBuilt(this.eDock))
            {
               Base.PopUp.openAlerta(Language.getLiteral(Language.AVISO_MUELLE_TITULO),Language.getLiteral(Language.AVISO_MUELLE_DESCRIPCION),"alert_ship2.jpg");
               _loc3_ = 0;
               while(_loc3_ < 20)
               {
                  Base.Commands.addCommand({
                     "cmd":Constants.CMD_BUY_SI_HELP,
                     "args":[this.eDock.buildingReference.tx,this.eDock.buildingReference.ty,Base.Main.townID,this.eDock.iID,1]
                  });
                  _loc3_++;
               }
               Base.Commands.addCommand({
                  "cmd":Constants.CMD_FINISH_SI,
                  "args":[this.eDock.buildingReference.tx,this.eDock.buildingReference.ty,Base.Main.townID,this.eDock.iID]
               });
               if(this.eDock.buildingReference.loaded == null)
               {
                  this.eDock.buildingReference.loaded = new DynamicData(new Object());
               }
               if(this.eDock.buildingReference.loaded.attrs == null)
               {
                  this.eDock.buildingReference.loaded.attrs = new Object();
               }
               this.eDock.buildingReference.loaded.attrs.si = null;
            }
         }
      }
      
      public function checkOpenZep() : void
      {
         var _loc1_:Object = null;
         var _loc3_:uint = 0;
         var _loc2_:StaticData = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_ZEPPELIN_TOWER);
         if(Base.Player.iLevel >= 30)
         {
            if(this.eZeppelinTower == null && !Base.Main.existsGift(new StoreObject(_loc2_)))
            {
               _loc1_ = Base.Iso.encontrarZonaProximaLibre(59,59,3,3,Config.EI_MAP_WIDTH);
               if(_loc1_.encontrado)
               {
                  _loc2_ = StaticDataLibrary.api.getItem(Constants.ID_BUILDING_ZEPPELIN_TOWER);
                  this.eZeppelinTower = Base.Main.addElement(_loc1_.ty * Config.EI_MAP_WIDTH + _loc1_.tx,_loc2_,false,false) as IsoBuilding;
                  MapInitializer.buyElementNoResources(this.eZeppelinTower);
               }
            }
            if(this.eZeppelinTower != null && Base.Main.IsBeingBuilt(this.eZeppelinTower))
            {
               Base.PopUp.openAlerta(Language.getLiteral(Language.AVISO_ZEPPELIN_TITULO),Language.getLiteral(Language.AVISO_ZEPPELIN_DESCRIPCION),"alert_zep2.jpg");
               _loc3_ = 0;
               while(_loc3_ < 20)
               {
                  Base.Commands.addCommand({
                     "cmd":Constants.CMD_BUY_SI_HELP,
                     "args":[this.eZeppelinTower.buildingReference.tx,this.eZeppelinTower.buildingReference.ty,Base.Main.townID,this.eZeppelinTower.iID,1]
                  });
                  _loc3_++;
               }
               Base.Commands.addCommand({
                  "cmd":Constants.CMD_FINISH_SI,
                  "args":[this.eZeppelinTower.buildingReference.tx,this.eZeppelinTower.buildingReference.ty,Base.Main.townID,this.eZeppelinTower.iID]
               });
               if(this.eZeppelinTower.buildingReference.loaded == null)
               {
                  this.eZeppelinTower.buildingReference.loaded = new DynamicData(new Object());
               }
               if(this.eZeppelinTower.buildingReference.loaded.attrs == null)
               {
                  this.eZeppelinTower.buildingReference.loaded.attrs = new Object();
               }
               this.eZeppelinTower.buildingReference.loaded.attrs.si = null;
            }
         }
      }
      
      public function getResourceMultiplier(param1:IsoElement = null) : int
      {
         var _loc2_:int = 1;
         if(param1 == null || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_RESOURCE_GOLD)
         {
            if(Base.Player.iLevel <= 10)
            {
               _loc2_ = 1;
            }
            else if(Base.Player.iLevel <= 15)
            {
               _loc2_ = 2;
            }
            else if(Base.Player.iLevel <= 20)
            {
               _loc2_ = 3;
            }
            else if(Base.Player.iLevel <= 25)
            {
               _loc2_ = 4;
            }
            else
            {
               _loc2_ = 5;
            }
         }
         return _loc2_;
      }
      
      public function CreateIsoElement(param1:BuildingReference, param2:int) : IsoElement
      {
         var _loc3_:IsoElement = null;
         if(param1 != null)
         {
            if(param1.building.id == Constants.ID_UNIT_MUMMY || param1.building.id == Constants.ID_UNIT_MUMMY_EVIL)
            {
               _loc3_ = new IsoMummy(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_HADES)
            {
               _loc3_ = new IsoHades(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_NEPTUNE)
            {
               _loc3_ = new IsoNeptune(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_ENT)
            {
               _loc3_ = new IsoEnt(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GREATER_DEMON)
            {
               _loc3_ = new IsoGreaterDemon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_LEONIDAS)
            {
               _loc3_ = new IsoLeonidas(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_CONAN)
            {
               _loc3_ = new IsoConan(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_HEFESTO)
            {
               _loc3_ = new IsoHefesto(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_ARES)
            {
               _loc3_ = new IsoAres(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_SPIKY_SPIDER)
            {
               _loc3_ = new IsoSpikySpider(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_DRAGON_PUNK || param1.building.id == Constants.ID_UNIT_DRAGON_PUNK_DJ)
            {
               _loc3_ = new IsoPunk(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_SAMURAI)
            {
               _loc3_ = new IsoSamurai(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_SAYAN_DRAGON || param1.building.id == Constants.ID_UNIT_SAYAN_DRAGON_DJ)
            {
               _loc3_ = new IsoLightDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOLDEN_DRAGON || param1.building.id == Constants.ID_UNIT_GOLDEN_DRAGON_DJ)
            {
               _loc3_ = new IsoGoldenDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_ARCANGEL)
            {
               _loc3_ = new IsoArcangel(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_MUERTE)
            {
               _loc3_ = new IsoMuerte(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_DOUBLE_HEAD_DRAGON_2 || param1.building.id == Constants.ID_UNIT_DOUBLE_HEAD_DRAGON_2_DJ)
            {
               _loc3_ = new IsoDoubleHeadDragon2(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_BLACK_DRAGON || param1.building.id == Constants.ID_UNIT_BLACK_DRAGON_DJ)
            {
               _loc3_ = new IsoBlackDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_LIGHTNING_DRAGON_DJ)
            {
               _loc3_ = new IsoLightingDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_DOUBLE_HEAD_DRAGON_DJ)
            {
               _loc3_ = new IsoDoubleHeadDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_RHODAS_COLOSSUS)
            {
               _loc3_ = new IsoRhodasColossus(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_CRYSTAL_DRAGON || param1.building.id == Constants.ID_UNIT_CRYSTAL_DRAGON_DJ)
            {
               _loc3_ = new IsoCrystalDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOD_POSEIDON)
            {
               _loc3_ = new IsoGodPoseidon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOD_ZEUS || param1.building.id == Constants.ID_UNIT_FURIOUS_ZEUS)
            {
               _loc3_ = new IsoGodZeus(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_FURIOUS_BULL_DRAGON || param1.building.id == Constants.ID_UNIT_FURIOUS_BULL_DRAGON_DJ)
            {
               _loc3_ = new IsoFuriousBullDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_MANTICORA)
            {
               _loc3_ = new IsoManticora(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_CHIMERA)
            {
               _loc3_ = new IsoChimera(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_RUBIES_DRAGON || param1.building.id == Constants.ID_UNIT_RUBIES_DRAGON_DJ)
            {
               _loc3_ = new IsoRubiesDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_ANGELICAL_DRAGON || param1.building.id == Constants.ID_UNIT_ANGELICAL_DRAGON_DJ)
            {
               _loc3_ = new IsoCelestialDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_DEATH_DRAGON || param1.building.id == Constants.ID_UNIT_DEATH_DRAGON_DJ)
            {
               _loc3_ = new IsoNecroDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GREEN_BAHAMUT_DRAGON || param1.building.id == Constants.ID_UNIT_BAHAMUT_DRAGON_DJ)
            {
               _loc3_ = new IsoGreenBahamutDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_RED_BAHAMUT_DRAGON || param1.building.id == Constants.ID_UNIT_RED_BAHAMUT_DJ)
            {
               _loc3_ = new IsoRedBahamutDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_VULCANO_DRAGON || param1.building.id == Constants.ID_UNIT_VULCANO_DRAGON_DJ)
            {
               _loc3_ = new IsoVulcanoDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_DRAGON_RED_BIG_PLAYER_DJ)
            {
               _loc3_ = new IsoFuriousRedDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_INFERNAL_DRAGON_DJ)
            {
               _loc3_ = new IsoInfernalDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_BAHAMUT_ELECTRIC || param1.building.id == Constants.ID_UNIT_BAHAMUT_ELECTRIC_DJ)
            {
               _loc3_ = new IsoElectricBahamutDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_DRAGON_HUNTER_1)
            {
               _loc3_ = new IsoDragonHunter(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_DRAGON_HUNTER_2)
            {
               _loc3_ = new IsoDragonHunter2(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_MONSTER_HUNTER)
            {
               _loc3_ = new IsoMonsterHunter(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_ANGELICAL_SUPER_HEALER)
            {
               _loc3_ = new IsoAngelicalSuperHealer(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOLDEN_BAHAMUT_DRAGON || param1.building.id == Constants.ID_UNIT_GOLDEN_BAHAMUT_DJ)
            {
               _loc3_ = new IsoGoldenBahamutDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_EGYPTIAN_DRAGON || param1.building.id == Constants.ID_UNIT_EGYPTIAN_DRAGON_DJ)
            {
               _loc3_ = new IsoEgyptianDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_BLACK_BAHAMUT_DRAGON || param1.building.id == Constants.ID_UNIT_BLACK_BAHAMUT_DJ)
            {
               _loc3_ = new IsoBlackBahamutDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_SCARAB_RIDER)
            {
               _loc3_ = new IsoScarabRider(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_CHAMALEON)
            {
               _loc3_ = new IsoChamaleon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_BAHAMUT_SUPREME)
            {
               _loc3_ = new IsoBahamutSupreme(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_BAHAMUT_PALADIN || param1.building.id == Constants.ID_UNIT_BAHAMUT_PALADIN_DJ)
            {
               _loc3_ = new IsoBahamutPaladin(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_SNAKE_DRAGON || param1.building.id == Constants.ID_UNIT_SNAKE_DRAGON_DJ)
            {
               _loc3_ = new IsoSnakeDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_ELF_BULL_RIDER)
            {
               _loc3_ = new IsoElfBullRiderDelegate(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_SNAKE_DRAGON_ELEC || param1.building.id == Constants.ID_UNIT_SNAKE_DRAGON_ELEC_DJ)
            {
               _loc3_ = new IsoSnakeDragonElec(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_ELF_PALADIN)
            {
               _loc3_ = new IsoElfSilverPaladin(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_FROSTFIRE_BAHAMUT || param1.building.id == Constants.ID_UNIT_FROSTFIRE_BAYAMUT_DJ)
            {
               _loc3_ = new IsoFrostFireDragonDelegate(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOLDEN_PALADIN)
            {
               _loc3_ = new IsoGoldenPaladin(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_RAINBOW_DRAGON || param1.building.id == Constants.ID_UNIT_RAINBOW_DRAGON_DJ)
            {
               _loc3_ = new IsoRainbowDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_DUAL_GODS_DRAGON || param1.building.id == Constants.ID_UNIT_DUAL_GODS_DRAGON_DJ)
            {
               _loc3_ = new IsoDualGodsDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_SUN_DRAGON || param1.building.id == Constants.ID_UNIT_SUN_DRAGON_DJ)
            {
               _loc3_ = new IsoSunDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GALAXY_DRAGON || param1.building.id == Constants.ID_UNIT_GALAXY_DRAGON_DJ)
            {
               _loc3_ = new IsoGalaxyDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_THREE_HEADED_DRAGON || param1.building.id == Constants.ID_UNIT_THREE_HEADED_DRAGON_DJ)
            {
               _loc3_ = new IsoThreeHeadedDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_ORC_SPECTRUM)
            {
               _loc3_ = new IsoOrcSpectrum(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_STAR_DRAGON || param1.building.id == Constants.ID_UNIT_STAR_DRAGON_DJ)
            {
               _loc3_ = new IsoStarDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOLDEN_DYNASTY_DRAGON || param1.building.id == Constants.ID_UNIT_GOLDEN_DYNASTY_DRAGON_DJ)
            {
               _loc3_ = new IsoGoldenDynastyDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_ORC_BOOMERANG)
            {
               _loc3_ = new IsoOrcBoomerang(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_INVISIBLE_KILLER)
            {
               _loc3_ = new IsoInvisibleKiller(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOD_ELEMENTAL_RED)
            {
               _loc3_ = new IsoGodElementalRed(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_COLOSSUS_FIRE)
            {
               _loc3_ = new IsoColossusFire(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOD_ELEMENTAL_FOREST)
            {
               _loc3_ = new IsoGodElementalForest(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_COLOSSUS_FOREST)
            {
               _loc3_ = new IsoColossusForest(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_FIRE_SOUL_EATER)
            {
               _loc3_ = new IsoFireSoulEater(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOD_ELEMENTAL_WATER)
            {
               _loc3_ = new IsoGodElementalWater(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_ELEMENTAL_WATER_COLOSSUS)
            {
               _loc3_ = new IsoColossusElementalWater(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_BIG_LURE)
            {
               _loc3_ = new IsoBigLure(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_MEDIEVAL_GOLDEN_SLAYER)
            {
               _loc3_ = new IsoMedievalGoldenSlayer(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOD_ELEMENTAL_HEAVEN)
            {
               _loc3_ = new IsoHeaven(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_ANTIMATTER_GOLEM)
            {
               _loc3_ = new IsoAntimatterGolem(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_COLOSSUS_HEAVEN)
            {
               _loc3_ = new IsoColossusHeaven(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_MEDIEVAL_ETHER_MESSIAH)
            {
               _loc3_ = new IsoMedievalEtherMessiah(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_MEDIEVAL_SAMURAI)
            {
               _loc3_ = new IsoMedievalSamurai(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_INFRAWORLD_COLLOSUS)
            {
               _loc3_ = new IsoInfraworldCollosus(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOD_ELEMENTAL_SOUL)
            {
               _loc3_ = new IsoGodElementalSoul(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_ANTIMATTER_GOLEM_LIMITED)
            {
               _loc3_ = new IsoAntimatterGolem(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_EVIL_GOD)
            {
               _loc3_ = new IsoGodElementalEvil(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_SKY_BAHAMUT || param1.building.id == Constants.ID_UNIT_SKY_DRAGON_DJ)
            {
               _loc3_ = new IsoSkyBahamutDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_PRIEST_GLADIATOR)
            {
               _loc3_ = new IsoPriestGladiator(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_MONSTER_GLADIATOR)
            {
               _loc3_ = new IsoMonsterGladiator(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_MOTHER_MONSTER)
            {
               _loc3_ = new IsoMotherMonster(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_HELL_DRAGON || param1.building.id == Constants.ID_UNIT_HELL_DJ)
            {
               _loc3_ = new IsoHellDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_SWAMP_MONSTER)
            {
               _loc3_ = new IsoSwapMonster(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_3_HEAD_ELEMENTAL_DRAGON || param1.building.id == Constants.ID_UNIT_3_HEAD_ELEMENTAL_DJ)
            {
               _loc3_ = new IsoThreeHeadElementalDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_4_WING_DRAGON || param1.building.id == Constants.ID_UNIT_4_WING_DJ)
            {
               _loc3_ = new IsoFourWingDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GALADIATOR_MINOTAUR)
            {
               _loc3_ = new IsoMinotaurGladiator(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_CHARIOT_GLADIATOR)
            {
               _loc3_ = new IsoChariotGladiator(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOD_EARTH)
            {
               _loc3_ = new IsoGodElementalEarth(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_CAESAR_GLADIATOR)
            {
               _loc3_ = new IsoCaesarGladiator(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_COLOSSUS_EARTH)
            {
               _loc3_ = new IsoColossusGenesisEarth(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOD_WIND)
            {
               _loc3_ = new IsoGodGenesisWind(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOD_SHADOW)
            {
               _loc3_ = new IsoGodGenesisShadow(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOD_ICE)
            {
               _loc3_ = new IsoGodGenesisIce(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOD_IRON)
            {
               _loc3_ = new IsoGodGenesisIron(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_EXTREME_ELEC_DRAGON || param1.building.id == Constants.ID_UNIT_EXTREME_ELEC_DJ)
            {
               _loc3_ = new IsoExtremeElectricDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_EXTREME_GOLD_DRAGON || param1.building.id == Constants.ID_UNIT_EXTREME_GOLD_DJ)
            {
               _loc3_ = new IsoExtremeGoldenDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_EXTREME_FIRE_DRAGON || param1.building.id == Constants.ID_UNIT_EXTREME_FIRE_DJ)
            {
               _loc3_ = new IsoExtremeFireDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_EXTREME_BULL_DRAGON || param1.building.id == Constants.ID_UNIT_EXTREME_BULL_DJ)
            {
               _loc3_ = new IsoExtremeBullDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_EXTREME_FROST_DRAGON || param1.building.id == Constants.ID_UNIT_EXTREME_FROST_DJ)
            {
               _loc3_ = new IsoExtremeFrostDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_EXTREME_FOREST_DRAGON || param1.building.id == Constants.ID_UNIT_EXTREME_FOREST_DJ)
            {
               _loc3_ = new IsoExtremeForestDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_EXTREME_WIND_DRAGON || param1.building.id == Constants.ID_UNIT_EXTREME_WIND_DJ)
            {
               _loc3_ = new IsoExtremeWindDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_EXTREME_SOUL_DRAGON || param1.building.id == Constants.ID_UNIT_EXTREME_SOUL_DJ)
            {
               _loc3_ = new IsoExtremeSoulDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_GOLDEN_EPIC_DRAGON || param1.building.id == Constants.ID_UNIT_GOLDEN_EPIC_DJ)
            {
               _loc3_ = new IsoGoldenEpicDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_BLACK_EPIC_DRAGON || param1.building.id == Constants.ID_UNIT_BLACK_EPIC_DJ)
            {
               _loc3_ = new IsoBlackEpicDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_ELECTRIC_EPIC_DRAGON || param1.building.id == Constants.ID_UNIT_ELECTRIC_EPIC_DJ)
            {
               _loc3_ = new IsoElectricEpicDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_JEWEL_EPIC_DRAGON || param1.building.id == Constants.ID_UNIT_JEWEL_EPIC_DJ)
            {
               _loc3_ = new IsoJewelEpicDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_RED_HOT_EPIC_DRAGON || param1.building.id == Constants.ID_UNIT_RED_HOT_EPIC_DJ)
            {
               _loc3_ = new IsoRedHotEpicDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_NEON_EPIC_DRAGON || param1.building.id == Constants.ID_UNIT_NEON_EPIC_DJ)
            {
               _loc3_ = new IsoNeonEpicDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_SKULL_EPIC_DRAGON || param1.building.id == Constants.ID_UNIT_SKULL_EPIC_DJ)
            {
               _loc3_ = new IsoSkullEpicDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_SHOGUN_EPIC_DRAGON || param1.building.id == Constants.ID_UNIT_SHOGUN_EPIC_DJ)
            {
               _loc3_ = new IsoShogunEpicDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.id == Constants.ID_UNIT_TAIJI_EPIC_DRAGON || param1.building.id == Constants.ID_UNIT_TAIJI_EPIC_DJ)
            {
               _loc3_ = new IsoTaijiEpicDragon(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_ANIMAL || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_ARCHER || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_CART || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_CLERIC || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_COW || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_FOOTMAN || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_MOUNTED || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_PEASANT || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_SETTLER || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_SHEEP || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_SIEGE || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_SPECIAL || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_BOSS || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_BOSS_ADD || param1
            .building.subcat_functional == Constants.SUBCATFUNC_UNIT_EAGLE || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_PET || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_HORSE || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_KAMIKAZE || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_BOAR || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_LIMIT_ADDER || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_WHITE_ELEMENT || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_BLUE_ELEMENT || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_BLACK_ELEMENT || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_RED_ELEMENT || param1.building.subcat_functional == Constants.SUBCATFUNC_UNIT_GREEN_ELEMENT)
            {
               _loc3_ = new IsoUnit(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_ARCHERY || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_BARRACKS || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_BLACKSMITH || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_CASTLE || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_CHURCH || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_DECO || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_DOOR || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_FARM || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_HOUSE || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_MARKET || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_MILL || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_MINE || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_RANCH || param1
            .building.subcat_functional == Constants.SUBCATFUNC_BUILDING_STABLE || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_TOWER || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_TOWNHALL || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_UNIVERSITY || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_WALL || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_WONDER || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_WORKSHOP || param1.building.subcat_functional == Constants.SUBCATFUNC_RESOURCE_GOLD || param1.building.subcat_functional == Constants.SUBCATFUNC_RESOURCE_TREE || param1.building.subcat_functional == Constants.SUBCATFUNC_RESOURCE_STONE || param1.building.subcat_functional == Constants.SUBCATFUNC_TREASURE || param1.building.subcat_functional == Constants.SUBCATFUNC_LOST || param1.building.subcat_functional == Constants.SUBCATFUNC_ACTIVATOR || param1.building.subcat_functional == Constants
            .SUBCATFUNC_STATUE_BOSS || param1.building.subcat_functional == Constants.SUBCATFUNC_ATREZZO || param1.building.subcat_functional == Constants.SUBCATFUNC_ISLE || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_HEROES || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_REFUGE || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_EAGLE || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_HEALING || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_COLLECT || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_FEATURE || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_WITH_STEPS || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_DOMES || param1.building.subcat_functional == Constants.SUBCATFUNC_RELIC || param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_DRAGONKILLER)
            {
               _loc3_ = new IsoBuilding(param1.x,param1.y,param1,param2);
            }
            else if(param1.building.subcat_functional == Constants.SUBCATFUNC_RESOURCE_GOLD || param1.building.subcat_functional == Constants.SUBCATFUNC_RESOURCE_TREE || param1.building.subcat_functional == Constants.SUBCATFUNC_RESOURCE_STONE || param1.building.subcat_functional == Constants.SUBCATFUNC_RESOURCE_REGEN)
            {
               _loc3_ = new IsoBuilding(param1.x,param1.y,param1,param2);
            }
            else
            {
               _loc3_ = new IsoElement(param1.x,param1.y,param1,param2);
            }
         }
         if(_loc3_ != null && _loc3_ is IsoFightingElement && IsoFightingElement(_loc3_).delegate != null)
         {
            IsoFightingElement(_loc3_).delegate.namespace1::onInit(IsoFightingElement(_loc3_));
         }
         if(param1.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_TOWER)
         {
            ++Base.Main.towersCount;
         }
         return _loc3_;
      }
      
      public function RemoveElement(param1:IsoElement, param2:Boolean = true) : Boolean
      {
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         _loc3_ = this.vIsoElements.indexOf(param1);
         if(_loc3_ >= 0)
         {
            this.vIsoElements.splice(_loc3_,1);
            --this.iNumElements;
            if(param1 is IsoFightingElement)
            {
               if(param1.PlayerID == Constants.PLAYER_SELF)
               {
                  _loc3_ = this.arPlayerIsoFightingElements.indexOf(param1);
                  if(_loc3_ >= 0)
                  {
                     this.arPlayerIsoFightingElements.splice(_loc3_,1);
                  }
                  if(param1.buildingReference.building.attack > 0 && param1.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_PEASANT)
                  {
                     --this.numBattleUnits;
                  }
                  if(param1 is IsoUnit)
                  {
                     _loc3_ = this.arPlayerUnits.indexOf(param1);
                     if(_loc3_ >= 0)
                     {
                        this.arPlayerUnits.splice(_loc3_,1);
                     }
                  }
                  else if(param1 is IsoBuilding && (IsoBuilding(param1).uiPopulationGranted > 0 || IsoBuilding(param1).iUnitCapacity > 0))
                  {
                     if(param1.buildingReference.building.category_id == Constants.CAT_WONDER)
                     {
                        _loc3_ = this.arAdditionalPopulation.indexOf(param1);
                        if(_loc3_ >= 0)
                        {
                           this.arAdditionalPopulation.splice(_loc3_,1);
                        }
                     }
                     IsoBuilding(param1).popAll();
                     _loc3_ = this.vPlayerPopulationBuildings.indexOf(param1);
                     if(_loc3_ >= 0)
                     {
                        this.vPlayerPopulationBuildings.splice(_loc3_,1);
                     }
                  }
                  if(param1 is IsoBuilding && IsoBuilding(param1).uiPopulationGranted > 0 || param1 is IsoUnit && param2)
                  {
                     Base.Player.updatePopulation();
                  }
               }
               else if(param1.PlayerID == Constants.PLAYER_ENEMY)
               {
                  _loc3_ = this.arEnemyIsoFightingElements.indexOf(param1);
                  if(_loc3_ >= 0)
                  {
                     this.arEnemyIsoFightingElements.splice(_loc3_,1);
                  }
               }
               if(param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_BOSS)
               {
                  _loc6_ = this.vBoss.indexOf(param1);
                  if(_loc6_ >= 0)
                  {
                     this.vBoss.splice(_loc6_,1);
                  }
               }
               if((param1 is IsoUnit || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_HEALING || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_CASTLE || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_TOWER || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_TOWNHALL) && param1.buildingReference.building.id != Constants.ID_BUILDING_TOWNHALL_1)
               {
                  _loc3_ = this.vUpdatableElements.indexOf(param1);
                  if(_loc3_ >= 0)
                  {
                     this.vUpdatableElements.splice(_loc3_,1);
                  }
               }
               if(param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_TREASURE)
               {
                  _loc3_ = this.arTreasureElements.indexOf(param1);
                  if(_loc3_ >= 0)
                  {
                     this.arTreasureElements.splice(_loc3_,1);
                  }
               }
               else if(param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_ACTIVATOR)
               {
                  _loc3_ = this.arTreasureActivators.indexOf(param1);
                  if(_loc3_ >= 0)
                  {
                     this.arTreasureActivators.splice(_loc3_,1);
                  }
               }
               else if(Base.Main.gameMode == Constants.GAME_MODE_NORMAL)
               {
                  switch(param1.buildingReference.building.subcat_functional)
                  {
                     case Constants.SUBCATFUNC_BUILDING_EAGLE:
                        this.eEagles = null;
                        break;
                     case Constants.SUBCATFUNC_BUILDING_MARKET:
                        if(param1.buildingReference.building.id == Constants.ID_BUILDING_MARKET_ALLIES || param1.buildingReference.building.id == Constants.ID_BUILDING_TROLL_MARKET_ALLIES)
                        {
                           Base.Main.resourceAlliesMarket = "n";
                           Base.Commands.addCommand({
                              "cmd":Constants.CMD_SET_RESOURCE_ALLIES,
                              "args":[Base.Main.resourceAlliesMarket,param1.buildingReference.tx,param1.buildingReference.ty,Base.Main.townID,param1.iID]
                           });
                           this.eAllyMarket = null;
                        }
                        else
                        {
                           this.eMarket = null;
                        }
                        break;
                     case Constants.SUBCATFUNC_BUILDING_BLACKSMITH:
                        this.eBlacksmith = null;
                        break;
                     case Constants.SUBCATFUNC_BUILDING_UNIVERSITY:
                        this.eUniversity = null;
                  }
                  switch(param1.buildingReference.building.id)
                  {
                     case Constants.ID_BUILDING_FITNESS:
                     case Constants.ID_BUILDING_TROLL_COLISEUM:
                        this.eFitness = null;
                        this.updateVillagersAbilities();
                        break;
                     case Constants.ID_BUILDING_MINERY:
                        this.eMinery = null;
                        break;
                     case Constants.ID_BUILDING_FORESTRY:
                        this.eForestry = null;
                        break;
                     case Constants.ID_BUILDING_TROLL_HARBOUR:
                     case Constants.ID_BUILDING_DOCK:
                        this.eDock = null;
                        break;
                     case Constants.ID_BUILDING_TROLL_ZEPPELIN:
                     case Constants.ID_BUILDING_ZEPPELIN_TOWER:
                        this.eZeppelinTower = null;
                        break;
                     case Constants.ID_BUILDING_LEADERSHIPSTATUE:
                        this.eLeadershipStatue = null;
                  }
                  Base.Main.numAttacks = Base.Iso.getNumAttacks();
               }
            }
            if(param1 is IsoBuilding && param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_DOMES)
            {
               DomeManager.removeDome(IsoBuilding(param1));
            }
            param1 = null;
            return true;
         }
         param1 = null;
         return false;
      }
      
      public function getNumAttacks() : int
      {
         var _loc1_:int = Config.ATTACKS_MAX;
         if(this.eLeadershipStatue != null)
         {
            _loc1_ += 1;
         }
         return Math.max(0,_loc1_ - this.iAttacksRealitzats);
      }
      
      private function GetNewIsoID() : int
      {
         ++this.iLastIsoID;
         return this.iLastIsoID - 1;
      }
      
      public function isTileWalkable(param1:int, param2:int) : Boolean
      {
         var _loc3_:Boolean = false;
         var _loc4_:Number = this.tileCordsToInt(param1,param2);
         return Base.Main.tileArray[param2 * Config.EI_MAP_WIDTH + param1] == -1 || Base.Main.tileArray[param2 * Config.EI_MAP_WIDTH + param1] != null && Base.Main.tileArray[param2 * Config.EI_MAP_WIDTH + param1].mc != null && IsoElement(Base.Main.tileArray[param2 * Config.EI_MAP_WIDTH + param1].mc).buildingReference != null && IsoElement(Base.Main.tileArray[param2 * Config.EI_MAP_WIDTH + param1].mc).buildingReference.building.elevation == 0;
      }
      
      public function isElementValidTarget(param1:IsoElement) : Boolean
      {
         var _loc2_:Boolean = true;
         var _loc3_:IsoUnit = param1 as IsoUnit;
         if(_loc3_ != null)
         {
            if(_loc3_.delegate != null)
            {
               if(!AbstractDelegate(_loc3_.delegate).isValidTarget)
               {
                  _loc2_ = false;
               }
            }
         }
         return _loc2_;
      }
      
      public function encontrarTileProximaLibre(param1:Number, param2:Number, param3:Boolean = false, param4:Boolean = false, param5:int = 200, param6:int = 200) : Object
      {
         var _loc7_:int = 0;
         var _loc8_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         var _loc11_:int = 0;
         var _loc12_:int = 0;
         var _loc13_:int = 0;
         var _loc14_:Array = null;
         var _loc15_:Object = null;
         var _loc16_:Number = NaN;
         var _loc17_:int = 0;
         var _loc18_:Object = null;
         if(Base.Main.tileArray[param2 * Config.EI_MAP_WIDTH + param1] == -1)
         {
            _loc15_ = Utils.TileToPixel(param1,param2);
            return {
               "x":_loc15_.x,
               "y":_loc15_.y,
               "tx":param1,
               "ty":param2,
               "encontrado":true
            };
         }
         if(!param3)
         {
            _loc11_ = 4;
         }
         else
         {
            _loc11_ = Config.EI_MAP_WIDTH;
         }
         _loc12_ = 1;
         while(_loc12_ <= _loc11_)
         {
            _loc13_ = 0;
            _loc14_ = new Array();
            _loc7_ = Math.max(0,param1 - _loc12_);
            while(_loc7_ <= param1 + _loc12_ && _loc7_ < Config.EI_MAP_WIDTH)
            {
               _loc8_ = param2 + _loc12_;
               if(_loc8_ < Config.EI_MAP_HEIGHT)
               {
                  if(Base.Main.tileArray[_loc8_ * Config.EI_MAP_WIDTH + _loc7_] == -1)
                  {
                     _loc16_ = (_loc7_ - param5) * (_loc7_ - param5) + (_loc8_ - param6) * (_loc8_ - param6);
                     _loc14_.push({
                        "tx":_loc7_,
                        "ty":_loc8_,
                        "d":_loc16_
                     });
                     _loc13_++;
                  }
               }
               _loc8_ = param2 - _loc12_;
               if(_loc8_ >= 0)
               {
                  if(Base.Main.tileArray[_loc8_ * Config.EI_MAP_WIDTH + _loc7_] == -1)
                  {
                     _loc16_ = (_loc7_ - param5) * (_loc7_ - param5) + (_loc8_ - param6) * (_loc8_ - param6);
                     _loc14_.push({
                        "tx":_loc7_,
                        "ty":_loc8_,
                        "d":_loc16_
                     });
                     _loc13_++;
                  }
               }
               _loc7_++;
            }
            _loc8_ = Math.max(0,param2 - _loc12_ + 1);
            while(_loc8_ <= param2 + _loc12_ - 1 && _loc8_ < Config.EI_MAP_HEIGHT)
            {
               _loc7_ = param1 - _loc12_;
               if(_loc7_ >= 0)
               {
                  if(Base.Main.tileArray[_loc8_ * Config.EI_MAP_WIDTH + _loc7_] == -1)
                  {
                     _loc16_ = (_loc7_ - param5) * (_loc7_ - param5) + (_loc8_ - param6) * (_loc8_ - param6);
                     _loc14_.push({
                        "tx":_loc7_,
                        "ty":_loc8_,
                        "d":_loc16_
                     });
                     _loc13_++;
                  }
               }
               _loc7_ = param1 + _loc12_;
               if(_loc7_ < Config.EI_MAP_WIDTH)
               {
                  if(Base.Main.tileArray[_loc8_ * Config.EI_MAP_WIDTH + _loc7_] == -1)
                  {
                     _loc16_ = (_loc7_ - param5) * (_loc7_ - param5) + (_loc8_ - param6) * (_loc8_ - param6);
                     _loc14_.push({
                        "tx":_loc7_,
                        "ty":_loc8_,
                        "d":_loc16_
                     });
                     _loc13_++;
                  }
               }
               _loc8_++;
            }
            if(_loc13_ > 0)
            {
               break;
            }
            _loc12_++;
         }
         if(_loc14_.length > 0)
         {
            _loc14_.sortOn("d",Array.NUMERIC);
            _loc18_ = _loc14_[0];
         }
         else
         {
            _loc18_ = {
               "tx":param1,
               "ty":param2
            };
         }
         _loc15_ = Utils.TileToPixel(_loc18_.tx,_loc18_.ty);
         _loc9_ = int(_loc15_.x);
         _loc10_ = int(_loc15_.y);
         return {
            "x":_loc9_,
            "y":_loc10_,
            "tx":_loc18_.tx,
            "ty":_loc18_.ty,
            "encontrado":_loc13_ > 0
         };
      }
      
      private function zonaLibre(param1:int, param2:int, param3:int, param4:int, param5:Boolean = true) : Boolean
      {
         var _loc7_:int = 0;
         if(param1 - param3 + 1 < 0 || param2 - param4 + 1 < 0 || param1 >= Config.EI_MAP_WIDTH || param2 >= Config.EI_MAP_HEIGHT)
         {
            return false;
         }
         var _loc6_:int = param2 - param4 + 1;
         while(_loc6_ <= param2)
         {
            _loc7_ = param1 - param3 + 1;
            while(_loc7_ <= param1)
            {
               if(Base.Main.tileArray[_loc6_ * Config.EI_MAP_WIDTH + _loc7_] != -1 || param5 && !Base.Main.ownLand(Base.Main.tileToLargeTile(_loc7_,_loc6_)))
               {
                  return false;
               }
               _loc7_++;
            }
            _loc6_++;
         }
         return true;
      }
      
      public function cmdZonaLibre(param1:Array) : void
      {
         if(!(param1.length >= 6 && param1.length <= 8))
         {
            Tracing.Trace("usage: zonaLibre <tx> <ty> <width> <height> <radius> [centerX] [centerY]");
            return;
         }
         var _loc2_:int = parseInt(param1[1]);
         var _loc3_:int = parseInt(param1[2]);
         var _loc4_:int = parseInt(param1[3]);
         var _loc5_:int = parseInt(param1[4]);
         var _loc6_:int = parseInt(param1[5]);
         var _loc7_:int = parseInt(param1[6]);
         var _loc8_:int = parseInt(param1[7]);
         var _loc9_:Object = this.encontrarZonaProximaLibre(_loc2_,_loc3_,_loc4_,_loc5_,_loc6_,_loc7_,_loc8_);
         Tracing.Trace("zona [encontrado:" + _loc9_.encontrado + ", tx:" + _loc9_.tx + ", ty:" + _loc9_.ty + "]");
      }
      
      public function encontrarZonaProximaLibre(param1:int, param2:int, param3:int, param4:int, param5:int, param6:int = -1, param7:int = -1, param8:Boolean = true) : Object
      {
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         var _loc11_:int = 0;
         var _loc12_:int = 0;
         var _loc13_:int = 0;
         var _loc14_:Object = null;
         var _loc15_:Number = NaN;
         var _loc18_:Object = null;
         var _loc16_:int = int.MAX_VALUE;
         var _loc17_:Object = null;
         if(param6 == -1)
         {
            param6 = param1;
         }
         if(param7 == -1)
         {
            param7 = param2;
         }
         if(this.zonaLibre(param1,param2,param3,param4,param8))
         {
            _loc14_ = Utils.TileToPixel(param1,param2);
            return {
               "x":_loc14_.x,
               "y":_loc14_.y,
               "tx":param1,
               "ty":param2,
               "encontrado":true
            };
         }
         _loc13_ = 1;
         while(_loc13_ <= param5)
         {
            _loc9_ = Math.max(0,param1 - _loc13_);
            while(_loc9_ <= param1 + _loc13_ && _loc9_ < Config.EI_MAP_WIDTH)
            {
               _loc10_ = param2 + _loc13_;
               if(this.zonaLibre(_loc9_,_loc10_,param3,param4,param8))
               {
                  _loc15_ = (_loc9_ - param6) * (_loc9_ - param6) + (_loc10_ - param7) * (_loc10_ - param7);
                  if(_loc15_ < _loc16_)
                  {
                     _loc17_ = {
                        "tx":_loc9_,
                        "ty":_loc10_
                     };
                     _loc16_ = _loc15_;
                  }
               }
               _loc10_ = param2 - _loc13_;
               if(this.zonaLibre(_loc9_,_loc10_,param3,param4,param8))
               {
                  _loc15_ = (_loc9_ - param6) * (_loc9_ - param6) + (_loc10_ - param7) * (_loc10_ - param7);
                  if(_loc15_ < _loc16_)
                  {
                     _loc17_ = {
                        "tx":_loc9_,
                        "ty":_loc10_
                     };
                     _loc16_ = _loc15_;
                  }
               }
               _loc9_++;
            }
            _loc10_ = Math.max(0,param2 - _loc13_ + 1);
            while(_loc10_ <= param2 + _loc13_ - 1 && _loc10_ < Config.EI_MAP_HEIGHT)
            {
               _loc9_ = param1 - _loc13_;
               if(this.zonaLibre(_loc9_,_loc10_,param3,param4,param8))
               {
                  _loc15_ = (_loc9_ - param6) * (_loc9_ - param6) + (_loc10_ - param7) * (_loc10_ - param7);
                  if(_loc15_ < _loc16_)
                  {
                     _loc17_ = {
                        "tx":_loc9_,
                        "ty":_loc10_
                     };
                     _loc16_ = _loc15_;
                  }
               }
               _loc9_ = param1 + _loc13_;
               if(this.zonaLibre(_loc9_,_loc10_,param3,param4,param8))
               {
                  _loc15_ = (_loc9_ - param6) * (_loc9_ - param6) + (_loc10_ - param7) * (_loc10_ - param7);
                  if(_loc15_ < _loc16_)
                  {
                     _loc17_ = {
                        "tx":_loc9_,
                        "ty":_loc10_
                     };
                     _loc16_ = _loc15_;
                  }
               }
               _loc10_++;
            }
            if(_loc17_ != null)
            {
               break;
            }
            _loc13_++;
         }
         if(_loc17_ == null)
         {
            _loc14_ = Utils.TileToPixel(param1,param2);
            _loc18_ = {
               "x":_loc14_.x,
               "y":_loc14_.y,
               "tx":param1,
               "ty":param2,
               "yx":0,
               "encontrado":false
            };
         }
         else
         {
            _loc14_ = Utils.TileToPixel(_loc17_.tx,_loc17_.ty);
            _loc18_ = {
               "x":_loc14_.x,
               "y":_loc14_.y,
               "tx":_loc17_.tx,
               "ty":_loc17_.ty,
               "yx":_loc17_.ty * Config.EI_MAP_WIDTH + _loc17_.tx,
               "encontrado":true
            };
         }
         return _loc18_;
      }
      
      public function encontrarTileProximaLibreParaEntrar(param1:Number, param2:Number, param3:Boolean = false, param4:Boolean = false, param5:int = 200, param6:int = 200) : Object
      {
         var _loc7_:int = 0;
         var _loc8_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         var _loc11_:int = 0;
         var _loc12_:int = 0;
         var _loc13_:int = 0;
         var _loc14_:Array = null;
         var _loc15_:Object = null;
         var _loc16_:Number = NaN;
         var _loc17_:int = 0;
         var _loc18_:Object = null;
         if(Base.Main.tileArray[param2 * Config.EI_MAP_WIDTH + param1] == -1)
         {
            _loc15_ = Utils.TileToPixel(param1,param2);
            return {
               "x":_loc15_.x,
               "y":_loc15_.y,
               "tx":param1,
               "ty":param2,
               "encontrado":true
            };
         }
         if(!param3)
         {
            _loc11_ = 4;
         }
         else
         {
            _loc11_ = Config.EI_MAP_WIDTH;
         }
         _loc12_ = 1;
         while(_loc12_ <= _loc11_)
         {
            _loc13_ = 0;
            _loc14_ = new Array();
            _loc7_ = param1 - _loc12_;
            while(_loc7_ <= param1 + _loc12_)
            {
               _loc8_ = param2 + _loc12_;
               if(_loc8_ < Config.EI_MAP_HEIGHT)
               {
                  if(Base.Main.tileArray[_loc8_ * Config.EI_MAP_WIDTH + _loc7_] == -1 || Base.Main.tileArray[_loc8_ * Config.EI_MAP_WIDTH + _loc7_].building.elevation == 0)
                  {
                     _loc16_ = (_loc7_ - param5) * (_loc7_ - param5) + (_loc8_ - param6) * (_loc8_ - param6);
                     _loc14_.push({
                        "tx":_loc7_,
                        "ty":_loc8_,
                        "d":_loc16_
                     });
                     _loc13_++;
                  }
               }
               _loc8_ = param2 - _loc12_;
               if(_loc8_ >= 0)
               {
                  if(Base.Main.tileArray[_loc8_ * Config.EI_MAP_WIDTH + _loc7_] == -1 || Base.Main.tileArray[_loc8_ * Config.EI_MAP_WIDTH + _loc7_].building.elevation == 0)
                  {
                     _loc16_ = (_loc7_ - param5) * (_loc7_ - param5) + (_loc8_ - param6) * (_loc8_ - param6);
                     _loc14_.push({
                        "tx":_loc7_,
                        "ty":_loc8_,
                        "d":_loc16_
                     });
                     _loc13_++;
                  }
               }
               _loc7_++;
            }
            _loc8_ = param2 - _loc12_ + 1;
            while(_loc8_ <= param2 + _loc12_ - 1)
            {
               _loc7_ = param1 - _loc12_;
               if(_loc7_ >= 0)
               {
                  if(Base.Main.tileArray[_loc8_ * Config.EI_MAP_WIDTH + _loc7_] == -1 || Base.Main.tileArray[_loc8_ * Config.EI_MAP_WIDTH + _loc7_].building.elevation == 0)
                  {
                     _loc16_ = (_loc7_ - param5) * (_loc7_ - param5) + (_loc8_ - param6) * (_loc8_ - param6);
                     _loc14_.push({
                        "tx":_loc7_,
                        "ty":_loc8_,
                        "d":_loc16_
                     });
                     _loc13_++;
                  }
               }
               _loc7_ = param1 + _loc12_;
               if(_loc7_ < Config.EI_MAP_WIDTH)
               {
                  if(Base.Main.tileArray[_loc8_ * Config.EI_MAP_WIDTH + _loc7_] == -1 || Base.Main.tileArray[_loc8_ * Config.EI_MAP_WIDTH + _loc7_].building.elevation == 0)
                  {
                     _loc16_ = (_loc7_ - param5) * (_loc7_ - param5) + (_loc8_ - param6) * (_loc8_ - param6);
                     _loc14_.push({
                        "tx":_loc7_,
                        "ty":_loc8_,
                        "d":_loc16_
                     });
                     _loc13_++;
                  }
               }
               _loc8_++;
            }
            if(_loc13_ > 0)
            {
               break;
            }
            _loc12_++;
         }
         if(_loc14_.length > 0)
         {
            _loc14_.sortOn("d",Array.NUMERIC);
            _loc18_ = _loc14_[0];
         }
         else
         {
            _loc18_ = {
               "tx":param1,
               "ty":param2
            };
         }
         _loc15_ = Utils.TileToPixel(_loc18_.tx,_loc18_.ty);
         _loc9_ = int(_loc15_.x);
         _loc10_ = int(_loc15_.y);
         return {
            "x":_loc9_,
            "y":_loc10_,
            "tx":_loc18_.tx,
            "ty":_loc18_.ty,
            "encontrado":_loc13_ > 0
         };
      }
      
      public function encontrarTileProximaLibreRandom(param1:Number, param2:Number, param3:Number = 0, param4:Boolean = false, param5:int = 0, param6:int = 0) : Object
      {
         var _loc7_:int = 0;
         var _loc8_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         var _loc11_:int = 0;
         var _loc12_:int = 0;
         var _loc13_:Boolean = false;
         var _loc14_:Array = null;
         var _loc15_:Object = null;
         var _loc16_:int = 0;
         var _loc17_:Object = null;
         var _loc18_:Object = null;
         if(Base.Main.tileArray[param2 * Config.EI_MAP_WIDTH + param1] == -1)
         {
            _loc15_ = Utils.TileToPixel(param1,param2);
            return {
               "x":_loc15_.x,
               "y":_loc15_.y,
               "tx":param1,
               "ty":param2,
               "tYx":param2 * Config.EI_MAP_WIDTH + param1,
               "encontrado":true
            };
         }
         if(!param3)
         {
            _loc11_ = 5;
         }
         else
         {
            _loc11_ = Config.EI_MAP_WIDTH;
         }
         _loc12_ = 1;
         while(_loc12_ <= _loc11_)
         {
            _loc13_ = false;
            _loc14_ = new Array();
            _loc7_ = param1 - _loc12_;
            while(_loc7_ <= param1 + _loc12_)
            {
               _loc8_ = param2 + _loc12_;
               if(_loc8_ < Config.EI_MAP_HEIGHT)
               {
                  if(Base.Main.tileArray[_loc8_ * Config.EI_MAP_WIDTH + _loc7_] == -1)
                  {
                     _loc14_.push({
                        "tx":_loc7_,
                        "ty":_loc8_
                     });
                     _loc13_ = true;
                  }
               }
               _loc8_ = param2 - _loc12_;
               if(_loc8_ >= 0)
               {
                  if(Base.Main.tileArray[_loc8_ * Config.EI_MAP_WIDTH + _loc7_] == -1)
                  {
                     _loc14_.push({
                        "tx":_loc7_,
                        "ty":_loc8_
                     });
                     _loc13_ = true;
                  }
               }
               _loc7_++;
            }
            _loc8_ = param2 - _loc12_ + 1;
            while(_loc8_ <= param2 + _loc12_ - 1)
            {
               _loc7_ = param1 - _loc12_;
               if(_loc7_ >= 0)
               {
                  if(Base.Main.tileArray[_loc8_ * Config.EI_MAP_WIDTH + _loc7_] == -1)
                  {
                     _loc14_.push({
                        "tx":_loc7_,
                        "ty":_loc8_
                     });
                     _loc13_ = true;
                  }
               }
               _loc7_ = param1 + _loc12_;
               if(_loc7_ < Config.EI_MAP_WIDTH)
               {
                  if(Base.Main.tileArray[_loc8_ * Config.EI_MAP_WIDTH + _loc7_] == -1)
                  {
                     _loc14_.push({
                        "tx":_loc7_,
                        "ty":_loc8_
                     });
                     _loc13_ = true;
                  }
               }
               _loc8_++;
            }
            if(_loc13_)
            {
               break;
            }
            _loc12_++;
         }
         if(_loc13_)
         {
            if(param4)
            {
               _loc17_ = _loc14_[0];
            }
            else
            {
               _loc16_ = Math.floor(Math.random() * _loc14_.length);
               _loc17_ = _loc14_[_loc16_];
            }
            _loc15_ = Utils.TileToPixel(_loc17_.tx,_loc17_.ty);
            _loc9_ = int(_loc15_.x);
            _loc10_ = int(_loc15_.y);
            _loc18_ = {
               "x":_loc9_,
               "y":_loc10_,
               "tx":_loc17_.tx,
               "ty":_loc17_.ty,
               "tYx":_loc17_.ty * Config.EI_MAP_WIDTH + _loc17_.tx,
               "encontrado":_loc13_
            };
         }
         else
         {
            _loc18_ = {
               "x":0,
               "y":0,
               "tx":0,
               "ty":0,
               "tYx":0,
               "encontrado":_loc13_
            };
         }
         return _loc18_;
      }
      
      public function VectorEntreTiles(param1:int, param2:int, param3:int, param4:int) : Object
      {
         var _loc5_:Object = null;
         var _loc6_:Number = NaN;
         var _loc7_:int = 0;
         var _loc8_:int = 0;
         _loc7_ = param3 - param1;
         _loc8_ = param4 - param2;
         _loc6_ = Math.sqrt(_loc7_ * _loc7_ + _loc8_ * _loc8_);
         _loc5_ = new Object();
         _loc5_.vx = Number(_loc7_) / _loc6_;
         _loc5_.vy = Number(_loc8_) / _loc6_;
         return _loc5_;
      }
      
      public function AplicarVectorATile(param1:int, param2:int, param3:Number, param4:Number, param5:Number) : Object
      {
         var _loc6_:Object = null;
         _loc6_ = new Object();
         _loc6_.tx = int(Math.round(Number(param1) + param3 * param5));
         _loc6_.ty = int(Math.round(Number(param2) + param4 * param5));
         if(_loc6_.tx < 0)
         {
            _loc6_.tx = 0;
         }
         if(_loc6_.ty < 0)
         {
            _loc6_.ty = 0;
         }
         if(_loc6_.tx >= Config.EI_MAP_WIDTH)
         {
            _loc6_.tx = Config.EI_MAP_WIDTH - 1;
         }
         if(_loc6_.ty >= Config.EI_MAP_HEIGHT)
         {
            _loc6_.ty = Config.EI_MAP_HEIGHT - 1;
         }
         return _loc6_;
      }
      
      public function getNearestTarget(param1:int, param2:int, param3:Boolean, param4:int, param5:Boolean = true, param6:Function = null) : IsoFightingElement
      {
         var _loc7_:int = 0;
         var _loc8_:int = 0;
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
         var _loc19_:Array = null;
         var _loc20_:int = 0;
         var _loc21_:IsoFightingElement = null;
         var _loc22_:int = 0;
         var _loc23_:Array = null;
         var _loc25_:int = 0;
         _loc15_ = -1;
         _loc20_ = param4 * param4;
         if(param6 == null)
         {
            param6 = this.fCheckNearestTarget;
         }
         if(param3)
         {
            _loc22_ = int(Constants.PLAYER_SELF);
         }
         else
         {
            _loc22_ = int(Constants.PLAYER_ENEMY);
         }
         if(param3)
         {
            _loc23_ = this.arPlayerIsoFightingElements;
         }
         else
         {
            _loc23_ = this.arEnemyIsoFightingElements;
         }
         _loc19_ = this.bucleNearestUnits(param1,param2,_loc23_);
         _loc19_.sortOn("sort",Array.NUMERIC);
         var _loc24_:int = int(_loc19_.length);
         _loc25_ = 0;
         while(_loc25_ < _loc24_)
         {
            _loc21_ = _loc19_[_loc25_];
            _loc14_ = _loc21_.sort;
            _loc16_ = _loc21_.buildingReference.tx;
            _loc17_ = _loc21_.buildingReference.ty;
            if(_loc21_.buildingReference.building.attack == 0)
            {
               _loc14_ -= Config.AGGRO_RANGE;
            }
            if(_loc14_ > _loc20_)
            {
               break;
            }
            if(param6(_loc21_,_loc22_))
            {
               if(!(!param5 && param1 == _loc16_ && param2 == _loc17_))
               {
                  _loc15_ = _loc25_;
                  _loc13_ = _loc14_;
                  break;
               }
            }
            _loc25_++;
         }
         if(_loc15_ == -1)
         {
            return null;
         }
         return _loc19_[_loc15_];
      }
      
      public function bucleNearestUnits(param1:int, param2:int, param3:Array) : Array
      {
         var _loc4_:Array = null;
         var _loc5_:int = 0;
         var _loc6_:int = 0;
         var _loc7_:int = 0;
         var _loc8_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         var _loc11_:int = 0;
         var _loc12_:IsoFightingElement = null;
         _loc4_ = new Array();
         _loc11_ = int(param3.length);
         _loc5_ = 0;
         while(_loc5_ < _loc11_)
         {
            _loc12_ = param3[_loc5_];
            _loc6_ = _loc12_.buildingReference.tx;
            _loc7_ = _loc12_.buildingReference.ty;
            _loc9_ = param1 - _loc6_;
            _loc10_ = param2 - _loc7_;
            _loc8_ = _loc9_ * _loc9_ + _loc10_ * _loc10_;
            if(_loc12_.buildingReference.building.attack == 0)
            {
               _loc8_ += Config.AGGRO_RANGE;
            }
            _loc12_.sort = _loc8_;
            _loc4_.push(_loc12_);
            _loc5_++;
         }
         return _loc4_;
      }
      
      public function getNearestUnits(param1:int, param2:int, param3:int, param4:int, param5:Boolean = true, param6:Function = null, param7:Boolean = true) : Array
      {
         var _loc8_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         var _loc11_:int = 0;
         var _loc12_:int = 0;
         var _loc13_:int = 0;
         var _loc14_:int = 0;
         var _loc15_:int = 0;
         var _loc16_:Array = null;
         var _loc17_:int = 0;
         var _loc18_:IsoFightingElement = null;
         var _loc19_:int = 0;
         var _loc20_:Array = null;
         _loc17_ = param3 * param3;
         if(param6 == null)
         {
            param6 = this.fCheckBattleUnit;
         }
         if(param7)
         {
            _loc19_ = int(Constants.PLAYER_SELF);
            _loc20_ = this.arPlayerIsoFightingElements;
         }
         else
         {
            _loc19_ = int(Constants.PLAYER_ENEMY);
            _loc20_ = this.arEnemyIsoFightingElements;
         }
         _loc16_ = new Array();
         _loc15_ = int(_loc20_.length);
         _loc8_ = 0;
         while(_loc8_ < _loc15_)
         {
            _loc18_ = _loc20_[_loc8_];
            _loc13_ = _loc18_.buildingReference.tx;
            _loc14_ = _loc18_.buildingReference.ty;
            _loc9_ = param1 - _loc13_;
            _loc10_ = param2 - _loc14_;
            _loc12_ = _loc9_ * _loc9_ + _loc10_ * _loc10_;
            if(_loc12_ <= _loc17_)
            {
               if(param6(_loc18_,_loc19_))
               {
                  if(!(!param5 && param1 == _loc13_ && param2 == _loc14_))
                  {
                     _loc18_.sort = _loc12_;
                     _loc16_.push(_loc18_);
                  }
               }
            }
            _loc8_++;
         }
         _loc16_.sortOn("sort",Array.NUMERIC);
         if(_loc16_.length > param4)
         {
            _loc16_.splice(param4);
         }
         return _loc16_;
      }
      
      public function getNearestToCaptureMe(param1:int, param2:int, param3:Boolean, param4:int) : IsoFightingElement
      {
         return this.getNearestTarget(param1,param2,param3,param4,false,this.fCheckNearestToCaptureMe);
      }
      
      public function fCheckNearestToCaptureMe(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1 is IsoUnit && IsoFightingElement(param1).PlayerID == param2 && !param1.bDead && IsoUnit(param1).eContainer == null)
         {
            return true;
         }
         return false;
      }
      
      public function getNearestBuilding(param1:int, param2:int, param3:Boolean, param4:int) : IsoFightingElement
      {
         return this.getNearestTarget(param1,param2,param3,param4,false,this.fCheckNearestBuilding);
      }
      
      public function fCheckNearestBuilding(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1 is IsoBuilding && IsoFightingElement(param1).PlayerID == param2 && !param1.bDead)
         {
            return true;
         }
         return false;
      }
      
      public function getNearestUnit(param1:int, param2:int, param3:Boolean, param4:int) : IsoFightingElement
      {
         return this.getNearestTarget(param1,param2,param3,param4,false,this.fCheckNearestUnit);
      }
      
      public function fCheckNearestUnit(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1 is IsoUnit && IsoFightingElement(param1).PlayerID == param2 && !param1.bDead && IsoUnit(param1).eContainer == null)
         {
            return true;
         }
         return false;
      }
      
      public function fCheckNearestSiege(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1.buildingReference != null && param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_SIEGE && IsoFightingElement(param1).PlayerID == param2 && !param1.bDead && IsoUnit(param1).eContainer == null)
         {
            return true;
         }
         return false;
      }
      
      public function getNearestToHeal(param1:int, param2:int, param3:Boolean, param4:int) : IsoFightingElement
      {
         return this.getNearestTarget(param1,param2,param3,param4,false,this.fCheckToHeal);
      }
      
      public function fCheckToHeal(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1 is IsoUnit && IsoFightingElement(param1).PlayerID == param2 && !param1.bDead && param1.iHealth < param1.buildingReference.building.life && IsoUnit(param1).eContainer == null && param1.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_SIEGE)
         {
            return true;
         }
         return false;
      }
      
      public function fCheckHealthLevel(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1 is IsoUnit && !param1.bDead && param1.iHealth < param2 && IsoUnit(param1).eContainer == null && param1.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_SIEGE)
         {
            return true;
         }
         return false;
      }
      
      public function getNearestToRepairSiege(param1:int, param2:int, param3:Boolean, param4:int) : IsoFightingElement
      {
         return this.getNearestTarget(param1,param2,param3,param4,false,this.fCheckToRepairSiege);
      }
      
      public function fCheckToRepairSiege(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1 is IsoUnit && IsoFightingElement(param1).PlayerID == param2 && !param1.bDead && param1.iHealth < param1.buildingReference.building.life && param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_SIEGE)
         {
            return true;
         }
         return false;
      }
      
      public function getNearestToConvert(param1:int, param2:int, param3:Boolean, param4:int) : IsoFightingElement
      {
         return this.getNearestTarget(param1,param2,param3,param4,false,this.fCheckToConvert);
      }
      
      public function fCheckToConvert(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1 is IsoUnit && IsoFightingElement(param1).PlayerID != param2 && !param1.bDead)
         {
            return true;
         }
         return false;
      }
      
      public function getNearestToResurrect(param1:int, param2:int, param3:Boolean, param4:int) : IsoFightingElement
      {
         return this.getNearestTarget(param1,param2,param3,param4,false,this.fCheckToResurrect);
      }
      
      public function fCheckToResurrect(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1.bDead && param1 is IsoUnit && IsoFightingElement(param1).PlayerID == param2)
         {
            return true;
         }
         return false;
      }
      
      public function getNearestEnemy(param1:int, param2:int, param3:Boolean, param4:int) : IsoFightingElement
      {
         return this.getNearestTarget(param1,param2,param3,param4,false,this.fCheckNearestTarget);
      }
      
      public function fCheckNearestTarget(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1 is IsoFightingElement && IsoFightingElement(param1).PlayerID == param2 && !param1.bDead && this.isElementValidTarget(param1) && (!(param1 is IsoUnit) || IsoUnit(param1).eContainer == null))
         {
            return true;
         }
         return false;
      }
      
      public function fCheckNearestTargetNotIncapacitated(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1 is IsoFightingElement && IsoFightingElement(param1).PlayerID == param2 && !param1.bDead && (!(param1 is IsoUnit) || IsoUnit(param1).eContainer == null) && (!(param1 is IsoUnit) || !IsoUnit(param1).Incapacitated))
         {
            return true;
         }
         return false;
      }
      
      public function fCheckNearestTargetNotBuildingNotIncapacitated(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1 is IsoFightingElement && !(param1 is IsoBuilding) && IsoFightingElement(param1).PlayerID == param2 && !param1.bDead && (!(param1 is IsoUnit) || IsoUnit(param1).eContainer == null) && (!(param1 is IsoUnit) || !IsoUnit(param1).Incapacitated))
         {
            return true;
         }
         return false;
      }
      
      public function fCheckBattleUnit(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1 is IsoUnit && param1.PlayerID == param2 && param1.uiAttack > 0 && param1.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_PEASANT && !param1.bDead && IsoUnit(param1).eContainer == null)
         {
            return true;
         }
         return false;
      }
      
      public function fCheckCanBePushedInAir(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(this.fCheckBattleUnit(param1,param2))
         {
            return (param1 as IsoUnit).canBePushedInAir;
         }
         return false;
      }
      
      public function fCheckBattleArcher(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1 is IsoUnit && param1.PlayerID == param2 && param1.uiAttack > 0 && (param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_ARCHER || param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_SIEGE) && !param1.bDead && IsoUnit(param1).eContainer == null)
         {
            return true;
         }
         return false;
      }
      
      public function getNearestSheepRanch(param1:int, param2:int) : IsoBuilding
      {
         return IsoBuilding(this.getNearestTarget(param1,param2,true,Config.EI_MAP_WIDTH + Config.EI_MAP_HEIGHT,false,this.fCheckNearestSheepRanch));
      }
      
      public function fCheckNearestSheepRanch(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1.buildingReference != null && (param1.buildingReference.building.id == Constants.ID_BUILDING_RANCH_SHEEP || param1.buildingReference.building.id == Constants.ID_BUILDING_RANCH_SHEEP_2 || param1.buildingReference.building.id == Constants.ID_BUILDING_RANCH_SHEEP_3) && !param1.bDead)
         {
            return true;
         }
         return false;
      }
      
      public function getNearestCowRanch(param1:int, param2:int) : IsoBuilding
      {
         return IsoBuilding(this.getNearestTarget(param1,param2,true,Config.EI_MAP_WIDTH + Config.EI_MAP_HEIGHT,false,this.fCheckNearestCowRanch));
      }
      
      public function fCheckNearestCowRanch(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1.buildingReference != null && (param1.buildingReference.building.id == Constants.ID_BUILDING_RANCH_COW || param1.buildingReference.building.id == Constants.ID_BUILDING_RANCH_COW_2 || param1.buildingReference.building.id == Constants.ID_BUILDING_RANCH_COW_3) && !param1.bDead)
         {
            return true;
         }
         return false;
      }
      
      public function getNearestTrainingStable(param1:int, param2:int) : IsoBuilding
      {
         return IsoBuilding(this.getNearestTarget(param1,param2,true,Config.EI_MAP_WIDTH + Config.EI_MAP_HEIGHT,false,this.fCheckNearestTrainingStable));
      }
      
      public function fCheckNearestTrainingStable(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1.buildingReference != null && param1.buildingReference.building.id == Constants.ID_BUILDING_STABLE_TRAINING && !param1.bDead)
         {
            return true;
         }
         return false;
      }
      
      public function getNearestBoarRanch(param1:int, param2:int) : IsoBuilding
      {
         return IsoBuilding(this.getNearestTarget(param1,param2,true,Config.EI_MAP_WIDTH + Config.EI_MAP_HEIGHT,false,this.fCheckNearestBoarRanch));
      }
      
      public function fCheckNearestBoarRanch(param1:IsoFightingElement, param2:int) : Boolean
      {
         if(param1 != null && param1.buildingReference != null && (param1.buildingReference.building.id == Constants.ID_BUILDING_TROLL_RANCH_BOAR_1 || param1.buildingReference.building.id == Constants.ID_BUILDING_TROLL_RANCH_BOAR_2 || param1.buildingReference.building.id == Constants.ID_BUILDING_TROLL_RANCH_BOAR_3) && !param1.bDead)
         {
            return true;
         }
         return false;
      }
      
      public function getTownHallLevel() : int
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         if(this.eTownHall == null)
         {
            _loc1_ = 0;
         }
         else
         {
            _loc2_ = this.eTownHall.buildingReference.building.id;
            switch(_loc2_)
            {
               case Constants.ID_BUILDING_TOWNHALL_1:
               case Constants.ID_BUILDING_TROLL_TOWNHALL_1:
                  _loc1_ = 1;
                  break;
               case Constants.ID_BUILDING_TOWNHALL_2:
               case Constants.ID_BUILDING_TROLL_TOWNHALL_2:
                  _loc1_ = 2;
                  break;
               case Constants.ID_BUILDING_TOWNHALL_3:
               case Constants.ID_BUILDING_TROLL_TOWNHALL_3:
                  _loc1_ = 3;
                  break;
               case Constants.ID_BUILDING_TOWNHALL_4:
                  _loc1_ = 4;
                  break;
               default:
                  _loc1_ = 0;
            }
         }
         return _loc1_;
      }
      
      public function getTownHall() : IsoBuilding
      {
         return this.eTownHall;
      }
      
      public function getTreasureChest() : IsoBuilding
      {
         return this.eTreasureChest;
      }
      
      public function distancePix(param1:int, param2:int, param3:IsoElement) : Number
      {
         var _loc4_:Number = NaN;
         var _loc5_:Number = NaN;
         var _loc6_:Number = NaN;
         var _loc7_:Number = NaN;
         var _loc8_:* = 0;
         var _loc9_:* = 0;
         var _loc10_:Object = null;
         _loc4_ = Config.EI_MAP_WIDTH;
         if(param3.buildingReference == null)
         {
            return -1;
         }
         _loc8_ = param3.buildingReference.tx;
         while(_loc8_ >= param3.buildingReference.tx - param3.buildingReference.building.width)
         {
            _loc9_ = param3.buildingReference.ty;
            while(_loc9_ >= param3.buildingReference.ty - param3.buildingReference.building.height)
            {
               _loc10_ = Utils.TileToPixel(_loc8_,_loc9_);
               _loc6_ = _loc10_.x - param1;
               _loc7_ = _loc10_.y - param2;
               _loc5_ = Math.sqrt(_loc6_ * _loc6_ + _loc7_ * _loc7_);
               if(_loc5_ < _loc4_)
               {
                  _loc4_ = _loc5_;
               }
               _loc9_--;
            }
            _loc8_--;
         }
         return _loc4_;
      }
      
      public function distance(param1:IsoElement, param2:IsoElement) : Array
      {
         var _loc3_:Number = NaN;
         var _loc4_:Number = NaN;
         var _loc5_:Number = NaN;
         var _loc6_:Number = NaN;
         var _loc7_:* = 0;
         var _loc8_:* = 0;
         var _loc9_:* = 0;
         var _loc10_:* = 0;
         var _loc11_:int = 0;
         var _loc12_:int = 0;
         var _loc13_:int = 0;
         var _loc14_:int = 0;
         _loc3_ = Config.EI_MAP_WIDTH;
         if(param1.buildingReference != null && param2.buildingReference != null)
         {
            _loc7_ = param1.buildingReference.tx;
            while(_loc7_ > param1.buildingReference.tx - param1.buildingReference.building.width)
            {
               _loc9_ = param1.buildingReference.ty;
               while(_loc9_ > param1.buildingReference.ty - param1.buildingReference.building.height)
               {
                  _loc8_ = param2.buildingReference.tx;
                  while(_loc8_ > param2.buildingReference.tx - param2.buildingReference.building.width)
                  {
                     _loc10_ = param2.buildingReference.ty;
                     while(_loc10_ > param2.buildingReference.ty - param2.buildingReference.building.height)
                     {
                        _loc5_ = Math.abs(_loc7_ - _loc8_);
                        _loc6_ = Math.abs(_loc9_ - _loc10_);
                        _loc4_ = Math.max(_loc5_,_loc6_);
                        if(_loc4_ < _loc3_)
                        {
                           _loc3_ = _loc4_;
                           _loc11_ = _loc7_;
                           _loc12_ = _loc9_;
                           _loc13_ = _loc8_;
                           _loc14_ = _loc10_;
                        }
                        _loc10_--;
                     }
                     _loc8_--;
                  }
                  _loc9_--;
               }
               _loc7_--;
            }
         }
         return [_loc3_,[_loc11_,_loc12_],[_loc13_,_loc14_]];
      }
      
      public function distanceTilesAprox(param1:int, param2:int, param3:int, param4:int) : Number
      {
         return Math.abs(param3 - param1) + Math.abs(param4 - param2);
      }
      
      public function getRadiusTiles(param1:IsoElement, param2:int, param3:int, param4:int, param5:int = -1) : Array
      {
         var _loc6_:int = 0;
         var _loc7_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:Object = null;
         var _loc11_:int = 0;
         var _loc12_:int = 0;
         var _loc13_:int = 0;
         var _loc14_:Boolean = false;
         var _loc8_:Array = new Array();
         if(param2 < 1)
         {
            return new Array();
         }
         _loc10_ = param1.buildingReference.building;
         _loc14_ = _loc10_.width % 2 == 0;
         _loc11_ = param1.buildingReference.tx - Math.floor(_loc10_.width / 2);
         _loc12_ = param1.buildingReference.ty - Math.floor(_loc10_.height / 2);
         _loc9_ = param2 + Math.floor(_loc10_.width / 2);
         if(param5 <= param2)
         {
            param5 = _loc9_;
         }
         else
         {
            param5 = _loc9_ + (param5 - param2);
         }
         while(_loc9_ <= param5)
         {
            _loc6_ = _loc11_ - _loc9_;
            if(_loc14_)
            {
               _loc6_++;
            }
            while(_loc6_ <= _loc11_ + _loc9_)
            {
               _loc7_ = _loc12_ + _loc9_;
               if(_loc7_ < Config.EI_MAP_HEIGHT)
               {
                  if(Base.Main.tileArray[_loc7_ * Config.EI_MAP_WIDTH + _loc6_] == -1)
                  {
                     _loc13_ = (_loc6_ - param3) * (_loc6_ - param3) + (_loc7_ - param4) * (_loc7_ - param4);
                     _loc8_.push({
                        "x":_loc6_,
                        "y":_loc7_,
                        "d":_loc13_
                     });
                  }
               }
               _loc7_ = _loc12_ - _loc9_;
               if(_loc14_)
               {
                  _loc7_++;
               }
               if(_loc7_ >= 0)
               {
                  if(Base.Main.tileArray[_loc7_ * Config.EI_MAP_WIDTH + _loc6_] == -1)
                  {
                     _loc13_ = (_loc6_ - param3) * (_loc6_ - param3) + (_loc7_ - param4) * (_loc7_ - param4);
                     _loc8_.push({
                        "x":_loc6_,
                        "y":_loc7_,
                        "d":_loc13_
                     });
                  }
               }
               _loc6_++;
            }
            _loc7_ = _loc12_ - _loc9_ + 1;
            if(_loc14_)
            {
               _loc7_++;
            }
            while(_loc7_ <= _loc12_ + _loc9_ - 1)
            {
               _loc6_ = _loc11_ - _loc9_;
               if(_loc14_)
               {
                  _loc6_++;
               }
               if(_loc6_ >= 0)
               {
                  if(Base.Main.tileArray[_loc7_ * Config.EI_MAP_WIDTH + _loc6_] == -1)
                  {
                     _loc13_ = (_loc6_ - param3) * (_loc6_ - param3) + (_loc7_ - param4) * (_loc7_ - param4);
                     _loc8_.push({
                        "x":_loc6_,
                        "y":_loc7_,
                        "d":_loc13_
                     });
                  }
               }
               _loc6_ = _loc11_ + _loc9_;
               if(_loc6_ < Config.EI_MAP_WIDTH)
               {
                  if(Base.Main.tileArray[_loc7_ * Config.EI_MAP_WIDTH + _loc6_] == -1)
                  {
                     _loc13_ = (_loc6_ - param3) * (_loc6_ - param3) + (_loc7_ - param4) * (_loc7_ - param4);
                     _loc8_.push({
                        "x":_loc6_,
                        "y":_loc7_,
                        "d":_loc13_
                     });
                  }
               }
               _loc7_++;
            }
            _loc9_++;
         }
         _loc8_.sortOn("d",Array.NUMERIC);
         if(Base.Main.bDebugFormation)
         {
            Base.Main.DebugDrawPath(_loc8_);
         }
         return _loc8_;
      }
      
      public function getCenterTile(param1:Array) : Array
      {
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc6_:BuildingReference = null;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         _loc3_ = int(param1.length);
         _loc2_ = 0;
         while(_loc2_ < _loc3_)
         {
            _loc6_ = param1[_loc2_];
            _loc4_ += _loc6_.tx;
            _loc5_ += _loc6_.ty;
            _loc2_++;
         }
         _loc4_ = Math.round(Number(_loc4_) / _loc3_);
         _loc5_ = Math.round(Number(_loc5_) / _loc3_);
         return [_loc4_,_loc5_];
      }
      
      private function _attackFormationAreTilesWalkable(param1:int, param2:int, param3:BuildingReference) : Boolean
      {
         var _loc6_:int = 0;
         var _loc7_:Object = null;
         var _loc9_:int = 0;
         return this.isTileWalkable(param1,param1);
      }
      
      public function distanceInlineInTiles(param1:int, param2:int, param3:int, param4:int) : uint
      {
         return uint(Math.pow(param1 - param3,2) + Math.pow(param2 - param4,2));
      }
      
      public function getAttackFormationTiles(param1:BuildingReference, param2:Array) : Array
      {
         var _loc5_:BuildingReference = null;
         var _loc6_:int = 0;
         var _loc7_:int = 0;
         var _loc8_:Vector.<Vector.<Object>> = null;
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         var _loc11_:int = 0;
         var _loc12_:int = 0;
         var _loc13_:int = 0;
         var _loc14_:int = 0;
         var _loc15_:int = 0;
         var _loc16_:Object = null;
         var _loc17_:int = 0;
         var _loc18_:Vector.<Object> = null;
         var _loc19_:Array = null;
         var _loc20_:Object = null;
         var _loc21_:Object = null;
         var _loc22_:Boolean = false;
         var _loc23_:Dictionary = null;
         var _loc24_:Boolean = false;
         var _loc25_:Array = null;
         var _loc26_:int = 0;
         var _loc27_:int = 0;
         var _loc28_:int = 0;
         var _loc29_:int = 0;
         var _loc30_:int = 0;
         var _loc31_:int = 0;
         var _loc3_:Array = [];
         var _loc4_:Array = [];
         if(param1 != null)
         {
            for each(_loc5_ in param2)
            {
               if(_loc5_ != null)
               {
                  _loc5_.sort = _loc5_.building.attack_range;
               }
            }
            param2.sortOn("sort",Array.NUMERIC | Array.DESCENDING);
            _loc6_ = Config.EI_MAP_WIDTH;
            _loc7_ = -1;
            _loc8_ = new Vector.<Vector.<Object>>();
            for each(_loc5_ in param2)
            {
               if(_loc5_ != null)
               {
                  if(_loc5_.sort < _loc6_)
                  {
                     _loc7_++;
                     _loc8_[_loc7_] = new Vector.<Object>();
                     _loc6_ = _loc5_.sort;
                  }
                  _loc8_[_loc7_].push(_loc5_);
               }
            }
            _loc23_ = new Dictionary();
            _loc25_ = [];
            _loc20_ = param1.building;
            _loc22_ = _loc20_.width % 2 == 0;
            _loc12_ = param1.tx - Math.floor(_loc20_.width / 2);
            _loc13_ = param1.ty - Math.floor(_loc20_.height / 2);
            for each(_loc18_ in _loc8_)
            {
               _loc14_ = int(_loc18_[0].sort);
               _loc15_ = _loc14_ + Math.floor(_loc20_.width / 2);
               for each(_loc5_ in _loc18_)
               {
                  _loc24_ = false;
                  while(!_loc24_)
                  {
                     _loc19_ = new Array();
                     _loc9_ = _loc12_ - _loc15_;
                     if(_loc22_)
                     {
                        _loc9_++;
                     }
                     while(_loc9_ <= _loc12_ + _loc15_)
                     {
                        _loc10_ = _loc13_ + _loc15_;
                        if(_loc10_ < Config.EI_MAP_HEIGHT)
                        {
                           _loc11_ = this.tileCordsToInt(_loc9_,_loc10_);
                           if((this.isTileWalkable(_loc9_,_loc10_) || param2.indexOf(Base.Main.tileArray[_loc11_]) >= 0) && !_loc23_[_loc11_] && (!_loc25_[_loc9_] || !_loc25_[_loc9_][_loc10_]))
                           {
                              _loc17_ = int(this.distanceInlineInTiles(_loc9_,_loc10_,_loc5_.tx,_loc5_.ty));
                              _loc19_.push({
                                 "yx":_loc11_,
                                 "x":_loc9_,
                                 "y":_loc10_,
                                 "d":_loc17_
                              });
                           }
                        }
                        _loc10_ = _loc13_ - _loc15_;
                        if(_loc22_)
                        {
                           _loc10_++;
                        }
                        if(_loc10_ >= 0)
                        {
                           _loc11_ = this.tileCordsToInt(_loc9_,_loc10_);
                           if((this.isTileWalkable(_loc9_,_loc10_) || param2.indexOf(Base.Main.tileArray[_loc11_]) >= 0) && !_loc23_[_loc11_] && (!_loc25_[_loc9_] || !_loc25_[_loc9_][_loc10_]))
                           {
                              _loc17_ = int(this.distanceInlineInTiles(_loc9_,_loc10_,_loc5_.tx,_loc5_.ty));
                              _loc19_.push({
                                 "yx":_loc11_,
                                 "x":_loc9_,
                                 "y":_loc10_,
                                 "d":_loc17_
                              });
                           }
                        }
                        _loc9_++;
                     }
                     _loc10_ = _loc13_ - _loc15_ + 1;
                     if(_loc22_)
                     {
                        _loc10_++;
                     }
                     while(_loc10_ <= _loc13_ + _loc15_ - 1)
                     {
                        _loc9_ = _loc12_ - _loc15_;
                        if(_loc22_)
                        {
                           _loc9_++;
                        }
                        if(_loc9_ >= 0)
                        {
                           _loc11_ = this.tileCordsToInt(_loc9_,_loc10_);
                           if((this.isTileWalkable(_loc9_,_loc10_) || param2.indexOf(Base.Main.tileArray[_loc11_]) >= 0) && !_loc23_[_loc11_] && (!_loc25_[_loc9_] || !_loc25_[_loc9_][_loc10_]))
                           {
                              _loc17_ = int(this.distanceInlineInTiles(_loc9_,_loc10_,_loc5_.tx,_loc5_.ty));
                              _loc19_.push({
                                 "yx":_loc11_,
                                 "x":_loc9_,
                                 "y":_loc10_,
                                 "d":_loc17_
                              });
                           }
                        }
                        _loc9_ = _loc12_ + _loc15_;
                        if(_loc9_ < Config.EI_MAP_WIDTH)
                        {
                           _loc11_ = this.tileCordsToInt(_loc9_,_loc10_);
                           if((this.isTileWalkable(_loc9_,_loc10_) || param2.indexOf(Base.Main.tileArray[_loc11_]) >= 0) && !_loc23_[_loc11_] && (!_loc25_[_loc9_] || !_loc25_[_loc9_][_loc10_]))
                           {
                              _loc17_ = int(this.distanceInlineInTiles(_loc9_,_loc10_,_loc5_.tx,_loc5_.ty));
                              _loc19_.push({
                                 "yx":_loc11_,
                                 "x":_loc9_,
                                 "y":_loc10_,
                                 "d":_loc17_
                              });
                           }
                        }
                        _loc10_++;
                     }
                     if(_loc19_.length > 0)
                     {
                        _loc19_.sortOn("d",Array.NUMERIC);
                        _loc23_[_loc19_[0].yx] = true;
                        _loc3_.push(_loc19_[0]);
                        _loc26_ = _loc5_.building.size - 1;
                        _loc27_ = _loc5_.building.size - 1;
                        _loc28_ = int(_loc19_[0].x);
                        _loc29_ = int(_loc19_[0].y);
                        if(_loc26_ >= 1 || _loc27_ >= 1)
                        {
                           _loc30_ = _loc28_ - _loc26_;
                           while(_loc30_ <= _loc28_ + _loc26_)
                           {
                              _loc31_ = _loc29_ - _loc27_;
                              while(_loc31_ <= _loc29_ + _loc27_)
                              {
                                 if(!(_loc30_ == _loc28_ && _loc31_ == _loc29_))
                                 {
                                    if(!_loc25_[_loc30_])
                                    {
                                       _loc25_[_loc30_] = [];
                                    }
                                    _loc25_[_loc30_][_loc31_] = true;
                                    _loc4_.push({
                                       "yx":this.tileCordsToInt(_loc30_,_loc31_),
                                       "x":_loc30_,
                                       "y":_loc31_
                                    });
                                 }
                                 _loc31_++;
                              }
                              _loc30_++;
                           }
                        }
                        _loc24_ = true;
                     }
                     else
                     {
                        _loc15_++;
                     }
                  }
               }
            }
            if(Base.Main.bDebugFormation)
            {
               Base.Main.DebugDrawPath(_loc3_);
            }
         }
         return _loc3_;
      }
      
      public function tileCordsToInt(param1:int, param2:int) : int
      {
         return param2 * Config.EI_MAP_WIDTH + param1;
      }
      
      public function getSpiralTiles(param1:int, param2:int, param3:int) : Array
      {
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         var _loc7_:Object = null;
         var _loc8_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         var _loc11_:Number = NaN;
         var _loc6_:Array = new Array();
         if(param3 < 0)
         {
            return new Array();
         }
         _loc4_ = param1;
         _loc5_ = param2;
         _loc8_ = 0;
         if(_loc4_ >= 0 && _loc4_ < Config.EI_MAP_WIDTH && _loc5_ >= 0 && _loc5_ < Config.EI_MAP_HEIGHT && Base.Main.tileArray[_loc5_ * Config.EI_MAP_WIDTH + _loc4_] == -1)
         {
            _loc11_ = (_loc4_ - param1) * (_loc4_ - param1) + (_loc5_ - param2) * (_loc5_ - param2);
            _loc6_.push({
               "x":_loc4_,
               "y":_loc5_,
               "d":_loc11_
            });
            _loc8_++;
         }
         _loc10_ = 1;
         _loc9_ = Config.EI_MAP_WIDTH;
         while(_loc10_ <= _loc9_ && _loc8_ < param3)
         {
            _loc4_ = param1 - _loc10_;
            while(_loc4_ <= param1 + _loc10_)
            {
               _loc5_ = param2 + _loc10_;
               if(_loc5_ < Config.EI_MAP_HEIGHT)
               {
                  if(Base.Main.tileArray[_loc5_ * Config.EI_MAP_WIDTH + _loc4_] == -1)
                  {
                     _loc11_ = (_loc4_ - param1) * (_loc4_ - param1) + (_loc5_ - param2) * (_loc5_ - param2);
                     _loc6_.push({
                        "x":_loc4_,
                        "y":_loc5_,
                        "d":_loc11_
                     });
                     if(++_loc8_ >= param3)
                     {
                        break;
                     }
                  }
               }
               _loc5_ = param2 - _loc10_;
               if(_loc5_ >= 0)
               {
                  if(Base.Main.tileArray[_loc5_ * Config.EI_MAP_WIDTH + _loc4_] == -1)
                  {
                     _loc11_ = (_loc4_ - param1) * (_loc4_ - param1) + (_loc5_ - param2) * (_loc5_ - param2);
                     _loc6_.push({
                        "x":_loc4_,
                        "y":_loc5_,
                        "d":_loc11_
                     });
                     if(++_loc8_ >= param3)
                     {
                        break;
                     }
                  }
               }
               _loc4_++;
            }
            if(_loc8_ >= param3)
            {
               break;
            }
            _loc5_ = param2 - _loc10_ + 1;
            while(_loc5_ <= param2 + _loc10_ - 1)
            {
               _loc4_ = param1 - _loc10_;
               if(_loc4_ >= 0)
               {
                  if(Base.Main.tileArray[_loc5_ * Config.EI_MAP_WIDTH + _loc4_] == -1)
                  {
                     _loc11_ = (_loc4_ - param1) * (_loc4_ - param1) + (_loc5_ - param2) * (_loc5_ - param2);
                     _loc6_.push({
                        "x":_loc4_,
                        "y":_loc5_,
                        "d":_loc11_
                     });
                     if(++_loc8_ >= param3)
                     {
                        break;
                     }
                  }
               }
               _loc4_ = param1 + _loc10_;
               if(_loc4_ < Config.EI_MAP_WIDTH)
               {
                  if(Base.Main.tileArray[_loc5_ * Config.EI_MAP_WIDTH + _loc4_] == -1)
                  {
                     _loc11_ = (_loc4_ - param1) * (_loc4_ - param1) + (_loc5_ - param2) * (_loc5_ - param2);
                     _loc6_.push({
                        "x":_loc4_,
                        "y":_loc5_,
                        "d":_loc11_
                     });
                     if(++_loc8_ >= param3)
                     {
                        break;
                     }
                  }
               }
               _loc5_++;
            }
            _loc10_++;
         }
         _loc6_.sortOn("d",Array.NUMERIC);
         if(Base.Main.bDebugFormation)
         {
            Base.Main.DebugDrawPath(_loc6_);
         }
         return _loc6_;
      }
      
      public function getSquareTiles(param1:int, param2:int, param3:int) : Array
      {
         var _loc4_:* = 0;
         var _loc5_:int = 0;
         var _loc7_:Object = null;
         var _loc8_:int = 0;
         var _loc9_:int = 0;
         var _loc10_:int = 0;
         var _loc11_:Number = NaN;
         var _loc6_:Array = new Array();
         if(param3 < 0)
         {
            return new Array();
         }
         _loc8_ = 0;
         _loc5_ = param2;
         _loc10_ = 0;
         _loc9_ = Config.EI_MAP_WIDTH;
         while(_loc10_ <= _loc9_ && _loc8_ < param3)
         {
            _loc4_ = int(param1 + _loc10_);
            if(_loc4_ >= 0 && _loc4_ < Config.EI_MAP_WIDTH)
            {
               _loc5_ = param2;
               while(_loc5_ <= param2 + _loc10_)
               {
                  if(_loc5_ >= 0 && _loc5_ < Config.EI_MAP_HEIGHT)
                  {
                     if(Base.Main.tileArray[_loc5_ * Config.EI_MAP_WIDTH + _loc4_] == -1)
                     {
                        _loc6_.push({
                           "x":_loc4_,
                           "y":_loc5_
                        });
                        if(++_loc8_ >= param3)
                        {
                           break;
                        }
                     }
                  }
                  _loc5_++;
               }
            }
            if(_loc10_ > 0 && _loc8_ < param3)
            {
               _loc5_ = param2 + _loc10_;
               if(_loc5_ >= 0 && _loc5_ < Config.EI_MAP_HEIGHT)
               {
                  _loc4_ = int(param1 + _loc10_ - 1);
                  while(_loc4_ >= param1)
                  {
                     if(_loc4_ >= 0 && _loc4_ < Config.EI_MAP_WIDTH)
                     {
                        if(Base.Main.tileArray[_loc5_ * Config.EI_MAP_WIDTH + _loc4_] == -1)
                        {
                           _loc6_.push({
                              "x":_loc4_,
                              "y":_loc5_
                           });
                           if(++_loc8_ >= param3)
                           {
                              break;
                           }
                        }
                     }
                     _loc4_--;
                  }
               }
            }
            _loc10_++;
         }
         if(Base.Main.bDebugFormation)
         {
            Base.Main.DebugDrawPath(_loc6_);
         }
         return _loc6_;
      }
      
      public function countPlayerBuildings() : int
      {
         var _loc1_:int = 0;
         var _loc2_:IsoElement = null;
         _loc1_ = 0;
         for each(_loc2_ in this.arPlayerIsoFightingElements)
         {
            if(_loc2_ is IsoBuilding)
            {
               _loc1_++;
            }
         }
         return _loc1_;
      }
      
      public function countPlayerVillagers() : int
      {
         var _loc1_:int = 0;
         var _loc2_:IsoElement = null;
         _loc1_ = 0;
         for each(_loc2_ in this.arPlayerIsoFightingElements)
         {
            if(_loc2_.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_PEASANT)
            {
               _loc1_++;
            }
         }
         return _loc1_ + this.countVillagersContained();
      }
      
      public function countUnitsContained() : int
      {
         var _loc1_:int = 0;
         var _loc2_:IsoElement = null;
         _loc1_ = 0;
         for each(_loc2_ in this.arPlayerIsoFightingElements)
         {
            if(_loc2_.buildingReference.building.unit_capacity > 0)
            {
               _loc1_ += IsoBuilding(_loc2_).vUnitsContained.length;
            }
         }
         return _loc1_;
      }
      
      public function countVillagersContained() : int
      {
         var _loc1_:int = 0;
         var _loc2_:IsoElement = null;
         _loc1_ = 0;
         for each(_loc2_ in this.arPlayerIsoFightingElements)
         {
            if(_loc2_.buildingReference.building.unit_capacity > 0 && (_loc2_.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_FARM || _loc2_.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_MILL || _loc2_.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_BUILDING_MINE || _loc2_.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_RESOURCE_TREE || _loc2_.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_RESOURCE_STONE || _loc2_.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_RESOURCE_GOLD))
            {
               _loc1_ += IsoBuilding(_loc2_).vUnitsContained.length;
            }
         }
         return _loc1_;
      }
      
      public function countElementsContainedBySubcatFunc(param1:int, param2:int) : int
      {
         var _loc3_:int = 0;
         var _loc4_:IsoElement = null;
         var _loc5_:IsoElement = null;
         _loc3_ = 0;
         for each(_loc4_ in this.arPlayerIsoFightingElements)
         {
            if(_loc4_.buildingReference.building.subcat_functional == param1)
            {
               for each(_loc5_ in IsoBuilding(_loc4_).vUnitsContained)
               {
                  if(_loc5_.buildingReference.building.subcat_functional == param2)
                  {
                     _loc3_++;
                  }
               }
            }
         }
         return _loc3_;
      }
      
      public function countElementsContainedById(param1:Array, param2:int) : int
      {
         var _loc3_:int = 0;
         var _loc4_:IsoElement = null;
         var _loc5_:IsoElement = null;
         _loc3_ = 0;
         for each(_loc4_ in this.arPlayerIsoFightingElements)
         {
            if(param1.indexOf(_loc4_.buildingReference.building.id) != -1)
            {
               for each(_loc5_ in IsoBuilding(_loc4_).vUnitsContained)
               {
                  if(_loc5_.buildingReference.building.subcat_functional == param2)
                  {
                     _loc3_++;
                  }
               }
            }
         }
         return _loc3_;
      }
      
      public function countPlayerUnits() : int
      {
         return this.arPlayerUnits.length;
      }
      
      public function countPlayerElementsBySubcatFunc(param1:int) : int
      {
         var _loc2_:int = 0;
         var _loc3_:IsoElement = null;
         var _loc4_:IsoElement = null;
         _loc2_ = 0;
         for each(_loc3_ in this.arPlayerIsoFightingElements)
         {
            if(_loc3_.buildingReference.building.subcat_functional == param1)
            {
               _loc2_++;
            }
         }
         for each(_loc3_ in this.arPlayerIsoFightingElements)
         {
            if(_loc3_.buildingReference.building.unit_capacity > 0)
            {
               for each(_loc4_ in IsoBuilding(_loc3_).vUnitsContained)
               {
                  if(_loc4_.buildingReference.building.subcat_functional == param1)
                  {
                     _loc2_++;
                  }
               }
            }
         }
         return _loc2_;
      }
      
      public function countPlayerElementsById(param1:Array) : int
      {
         var _loc2_:int = 0;
         var _loc3_:IsoElement = null;
         var _loc4_:IsoElement = null;
         _loc2_ = 0;
         for each(_loc3_ in this.arPlayerIsoFightingElements)
         {
            if(param1.indexOf(_loc3_.buildingReference.building.id) != -1)
            {
               _loc2_++;
            }
         }
         for each(_loc3_ in this.arPlayerIsoFightingElements)
         {
            if(_loc3_.buildingReference.building.unit_capacity > 0)
            {
               for each(_loc4_ in IsoBuilding(_loc3_).vUnitsContained)
               {
                  if(param1.indexOf(_loc4_.buildingReference.building.id) != -1)
                  {
                     _loc2_++;
                  }
               }
            }
         }
         return _loc2_;
      }
      
      public function countTrolls() : int
      {
         var _loc1_:int = 0;
         var _loc2_:IsoElement = null;
         if(Base.Main.addingBuildings)
         {
            return 1;
         }
         _loc1_ = 0;
         for each(_loc2_ in this.arEnemyIsoFightingElements)
         {
            if(_loc2_ is IsoUnit)
            {
               _loc1_++;
            }
         }
         return _loc1_;
      }
      
      public function countPumpkins() : int
      {
         var _loc1_:int = 0;
         var _loc2_:IsoElement = null;
         _loc1_ = 0;
         for each(_loc2_ in this.arEnemyIsoFightingElements)
         {
            if(_loc2_.buildingReference.building.id == Constants.ID_UNIT_HW_PUMPKIN_MONSTER_EVIL)
            {
               _loc1_++;
            }
         }
         return _loc1_;
      }
      
      public function countInBBox(param1:Array, param2:int, param3:int, param4:int, param5:int) : void
      {
      }
      
      public function fMeleeUnit(param1:IsoElement, param2:int) : Boolean
      {
         if(!(param1 != null && param1.buildingReference != null && param1 is IsoUnit && param1.PlayerID == param2))
         {
            return false;
         }
         switch(param1.buildingReference.building.subcat_functional)
         {
            case Constants.SUBCATFUNC_UNIT_CLERIC:
            case Constants.SUBCATFUNC_UNIT_FOOTMAN:
            case Constants.SUBCATFUNC_UNIT_MOUNTED:
            case Constants.SUBCATFUNC_UNIT_SPECIAL:
               if(IsoUnit(param1).iAttackRange <= 1)
               {
                  return true;
               }
               return false;
            default:
               return false;
         }
      }
      
      public function fRangedUnit(param1:IsoElement, param2:int) : Boolean
      {
         if(!(param1 is IsoUnit && param1.buildingReference != null && param1.PlayerID == param2))
         {
            return false;
         }
         switch(param1.buildingReference.building.subcat_functional)
         {
            case Constants.SUBCATFUNC_UNIT_ARCHER:
            case Constants.SUBCATFUNC_UNIT_MOUNTED:
               if(IsoUnit(param1).iAttackRange > 1)
               {
                  return true;
               }
               return false;
            default:
               return false;
         }
      }
      
      public function fSiegeUnit(param1:IsoElement, param2:int) : Boolean
      {
         if(!(param1 is IsoUnit && param1.buildingReference != null && param1.PlayerID == param2))
         {
            return false;
         }
         switch(param1.buildingReference.building.subcat_functional)
         {
            case Constants.SUBCATFUNC_UNIT_SIEGE:
               return true;
            default:
               return false;
         }
      }
      
      public function fWorkerUnit(param1:IsoElement, param2:int) : Boolean
      {
         if(!(param1 is IsoUnit && param1.buildingReference != null && param1.PlayerID == param2))
         {
            return false;
         }
         switch(param1.buildingReference.building.subcat_functional)
         {
            case Constants.SUBCATFUNC_UNIT_PEASANT:
               return true;
            default:
               return false;
         }
      }
      
      public function fHealerUnit(param1:IsoElement, param2:int) : Boolean
      {
         if(param1 is IsoUnit && param1.buildingReference != null && param1.PlayerID == param2 && (param1.buildingReference.building.id == Constants.ID_UNIT_CLERIC_HEALER || param1.buildingReference.building.id == Constants.ID_UNIT_TROLL_HEALER || param1.buildingReference.building.id == Constants.ID_UNIT_ISIS_HEALER || param1.buildingReference.building.id == Constants.ID_UNIT_ANGELICAL_SUPER_HEALER))
         {
            return true;
         }
         return false;
      }
      
      public function fMechUnit(param1:IsoElement, param2:int) : Boolean
      {
         if(param1 is IsoUnit && param1.buildingReference != null && param1.PlayerID == param2 && param1.buildingReference.building.id == Constants.ID_UNIT_CLERIC_ENGINEER)
         {
            return true;
         }
         return false;
      }
      
      public function fMonkUnit(param1:IsoElement, param2:int) : Boolean
      {
         if(param1 is IsoUnit && param1.buildingReference != null && param1.PlayerID == param2 && param1.buildingReference.building.id == Constants.ID_UNIT_CLERIC_MONK)
         {
            return true;
         }
         return false;
      }
      
      public function fKamikazeUnit(param1:IsoElement, param2:int) : Boolean
      {
         if(!(param1 is IsoUnit && param1.buildingReference != null && param1.PlayerID == param2))
         {
            return false;
         }
         switch(param1.buildingReference.building.subcat_functional)
         {
            case Constants.SUBCATFUNC_UNIT_KAMIKAZE:
               return true;
            default:
               return false;
         }
      }
      
      public function fForest(param1:IsoElement, param2:int) : Boolean
      {
         if(param1 is IsoUnit && param1.buildingReference != null && param1.PlayerID == param2 && param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_GREEN_ELEMENT)
         {
            return true;
         }
         return false;
      }
      
      public function fLight(param1:IsoElement, param2:int) : Boolean
      {
         if(param1 is IsoUnit && param1.buildingReference != null && param1.PlayerID == param2 && param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_WHITE_ELEMENT)
         {
            return true;
         }
         return false;
      }
      
      public function fFire(param1:IsoElement, param2:int) : Boolean
      {
         if(param1 is IsoUnit && param1.buildingReference != null && param1.PlayerID == param2 && param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_RED_ELEMENT)
         {
            return true;
         }
         return false;
      }
      
      public function fWater(param1:IsoElement, param2:int) : Boolean
      {
         if(param1 is IsoUnit && param1.buildingReference != null && param1.PlayerID == param2 && param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_BLUE_ELEMENT)
         {
            return true;
         }
         return false;
      }
      
      public function fSoul(param1:IsoElement, param2:int) : Boolean
      {
         if(param1 is IsoUnit && param1.buildingReference != null && param1.PlayerID == param2 && param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_BLACK_ELEMENT)
         {
            return true;
         }
         return false;
      }
      
      public function getCurrentArmy() : Array
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:IsoUnit = null;
         var _loc4_:Array = null;
         var _loc5_:Array = null;
         _loc4_ = new Array();
         _loc2_ = int(this.arPlayerUnits.length);
         _loc1_ = 0;
         while(_loc1_ < _loc2_)
         {
            _loc3_ = this.arPlayerUnits[_loc1_];
            if(!_loc3_.summoned && _loc3_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_PEASANT && _loc3_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_COW && _loc3_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_SHEEP && _loc3_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_HORSE && _loc3_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_SETTLER && _loc3_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_BOAR && _loc3_.buildingReference.building.subcat_functional != Constants.SUBCATFUNC_UNIT_CART)
            {
               _loc4_.push(_loc3_.buildingReference.building.id);
            }
            _loc1_++;
         }
         return Utils.ArrayToCountedArray(_loc4_);
      }
      
      public function getBoundariesLargeTile(param1:int) : Array
      {
         var _loc2_:Array = null;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         _loc2_ = new Array();
         _loc3_ = (Math.abs(param1) - 1) % 5;
         _loc4_ = Math.floor((Math.abs(param1) - 1) / 5);
         _loc2_[0] = _loc3_ * Config.EI_TILES_IN_BIGTILE;
         _loc2_[1] = (_loc3_ + 1) * Config.EI_TILES_IN_BIGTILE - 1;
         _loc2_[2] = _loc4_ * Config.EI_TILES_IN_BIGTILE;
         _loc2_[3] = (_loc4_ + 1) * Config.EI_TILES_IN_BIGTILE - 1;
         return _loc2_;
      }
      
      public function getLinePath(param1:int, param2:int, param3:int, param4:int) : Array
      {
         var _loc5_:Array = null;
         var _loc6_:* = 0;
         var _loc7_:* = 0;
         _loc6_ = param1;
         _loc7_ = param2;
         _loc5_ = new Array();
         _loc5_.push({
            "x":_loc6_,
            "y":_loc7_
         });
         while(_loc6_ != param3 || _loc7_ != param4)
         {
            if(_loc6_ < param3)
            {
               _loc6_++;
            }
            else if(_loc6_ > param3)
            {
               _loc6_--;
            }
            if(_loc7_ < param4)
            {
               _loc7_++;
            }
            else if(_loc7_ > param4)
            {
               _loc7_--;
            }
            _loc5_.push({
               "x":_loc6_,
               "y":_loc7_
            });
         }
         _loc5_.shift();
         return _loc5_;
      }
      
      public function getLargeTile(param1:int, param2:int) : int
      {
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:int = 0;
         _loc3_ = Math.floor(param1 / Config.EI_TILES_IN_BIGTILE);
         _loc4_ = Math.floor(param2 / Config.EI_TILES_IN_BIGTILE);
         _loc5_ = _loc4_ * 5 + _loc3_ + 1;
         if(_loc3_ == 0 || _loc4_ == 0 || _loc3_ == 4 || _loc4_ == 4)
         {
            _loc5_ = -_loc5_;
         }
         return _loc5_;
      }
      
      public function updateVillagersAbilities() : void
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:IsoUnit = null;
         var _loc6_:Object = null;
         var _loc5_:int = this.iVillagerSpeed;
         var _loc7_:Array = ["I","I","II","III","IV"];
         _loc3_ = this.getTownHallLevel();
         this.iVillagerSpeed = Config.VILLAGER_SPEED[_loc3_];
         this.iVillagerQueue = Config.VILLAGER_QUEUE[_loc3_];
         if(Base.Main.tutorialMode)
         {
            this.iVillagerQueue = 10;
         }
         if(Base.Player.currentRace == Constants.FACTION_HUMAN)
         {
            this.sVillagerName = Language.getLiteral(Language.UNIT_NOMBRE_CAMPESINO_HUMANO,[_loc7_[_loc3_]]);
         }
         else
         {
            this.sVillagerName = Language.getLiteral(Language.UNIT_NOMBRE_CAMPESINO_TROLL,[_loc7_[_loc3_]]);
         }
         if(Base.Iso.eFitness != null)
         {
            this.iVillagerSpeed += Config.FITNESS_SPEED_INCREMENT;
            this.iVillagerQueue += Config.LIBRARY_MEMORY_INCREMENT;
         }
         _loc6_ = StaticDataLibrary.api.getItem(Constants.ID_UNIT_PEASANT_MALE);
         _loc6_.name = this.sVillagerName;
         _loc6_ = StaticDataLibrary.api.getItem(Constants.ID_UNIT_PEASANT_FEMALE);
         _loc6_.name = this.sVillagerName;
         _loc2_ = int(this.arPlayerUnits.length);
         _loc1_ = 0;
         while(_loc1_ < _loc2_)
         {
            _loc4_ = this.arPlayerUnits[_loc1_];
            if(_loc4_.buildingReference != null && _loc4_.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_PEASANT)
            {
               _loc4_.buildingReference.building.velocity = this.iVillagerSpeed;
               _loc4_.buildingReference.building.name = this.sVillagerName;
               _loc4_.sName = this.sVillagerName;
               _loc4_.uiSpeed = this.iVillagerSpeed;
            }
            _loc1_++;
         }
      }
      
      public function updateVillagerAbilities(param1:IsoUnit) : void
      {
         var _loc2_:int = 0;
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc5_:IsoUnit = null;
         var _loc7_:Object = null;
         var _loc6_:int = this.iVillagerSpeed;
         var _loc8_:Array = ["I","I","II","III","IV"];
         _loc4_ = this.getTownHallLevel();
         this.iVillagerSpeed = Config.VILLAGER_SPEED[_loc4_];
         this.iVillagerQueue = Config.VILLAGER_QUEUE[_loc4_];
         if(Base.Main.tutorialMode)
         {
            this.iVillagerQueue = 10;
         }
         if(Base.Player.currentRace == Constants.FACTION_HUMAN)
         {
            this.sVillagerName = Language.getLiteral(Language.UNIT_NOMBRE_CAMPESINO_HUMANO,[_loc8_[_loc4_]]);
         }
         else
         {
            this.sVillagerName = Language.getLiteral(Language.UNIT_NOMBRE_CAMPESINO_TROLL,[_loc8_[_loc4_]]);
         }
         if(Base.Iso.eFitness != null)
         {
            this.iVillagerSpeed += Config.FITNESS_SPEED_INCREMENT;
            this.iVillagerQueue += Config.LIBRARY_MEMORY_INCREMENT;
         }
         if(param1.buildingReference != null && param1.buildingReference.building.subcat_functional == Constants.SUBCATFUNC_UNIT_PEASANT)
         {
            param1.buildingReference.building.velocity = this.iVillagerSpeed;
            param1.buildingReference.building.name = this.sVillagerName;
            param1.sName = this.sVillagerName;
            param1.uiSpeed = this.iVillagerSpeed;
         }
      }
      
      public function getDifferenceCost(param1:StaticData, param2:StaticData) : Array
      {
         var _loc3_:String = null;
         var _loc4_:int = 0;
         _loc3_ = param2.cost_type;
         _loc4_ = param2.cost;
         return [_loc4_,_loc3_];
      }
      
      public function getAdditionalPopulation() : int
      {
         var _loc1_:int = 0;
         var _loc2_:int = 0;
         var _loc3_:IsoBuilding = null;
         var _loc4_:int = 0;
         _loc4_ = 0;
         _loc2_ = int(this.arAdditionalPopulation.length);
         _loc1_ = 0;
         while(_loc1_ < _loc2_)
         {
            _loc3_ = this.arAdditionalPopulation[_loc1_];
            if(_loc3_.buildingReference != null)
            {
               if(_loc3_.buildingReference.building.id == Constants.ID_BUILDING_WONDER_SOCIAL)
               {
                  _loc4_ += Base.Player.increasedPopulation * Base.Items.globals.POPULATION_INCREASE;
               }
               else
               {
                  _loc4_ += _loc3_.buildingReference.building.population;
               }
            }
            _loc1_++;
         }
         return _loc4_;
      }
      
      public function findElementsOf(param1:int, param2:int, param3:int) : Array
      {
         var _loc6_:BuildingReference = null;
         var _loc4_:Array = [];
         var _loc5_:Dictionary = new Dictionary();
         this.findRecursiveElementsOf(_loc5_,param1,param2,param3);
         for each(_loc6_ in _loc5_)
         {
            if(_loc6_.tx != param2 || _loc6_.ty != param3)
            {
               _loc6_.mc.sort = this.distanceTilesAprox(param2,param3,_loc6_.tx,_loc6_.ty);
               _loc4_.push(_loc6_.mc);
            }
         }
         _loc4_.sortOn("sort",Array.NUMERIC);
         return _loc4_;
      }
      
      public function doWhirlwind(param1:IsoUnit, param2:Number = 0.45, param3:uint = 1, param4:uint = 3) : void
      {
         var enemies:Array = null;
         var unit:IsoUnit = param1;
         var attackDamageMultiplier:Number = param2;
         var pushInAirTiles:uint = param3;
         var maxRange:uint = param4;
         enemies = Base.Iso.getNearestUnits(unit.buildingReference.tx,unit.buildingReference.ty,maxRange,20,true,function(param1:IsoFightingElement, param2:int):Boolean
         {
            return param1 != null && !param1.bDead && param1.PlayerID == param2 && param1 is IsoUnit;
         },unit.PlayerID == Constants.PLAYER_ENEMY);
         var i:uint = 0;
         while(i < enemies.length)
         {
            if(enemies[i] != null && !IsoUnit(enemies[i]).bDead)
            {
               if(enemies[i] is IsoUnit)
               {
                  IsoUnit(enemies[i]).Incapacitated = false;
               }
               IsoUnit(enemies[i]).pushInAir(unit,pushInAirTiles);
               IsoUnit(enemies[i]).recibirAtaque(unit.uiAttack * attackDamageMultiplier,unit);
               if(unit.TargetElement == null)
               {
                  if(!IsoUnit(enemies[i]).bDead)
                  {
                     unit.TargetElement = IsoFightingElement(enemies[i]);
                  }
               }
            }
            i++;
         }
      }
      
      private function findRecursiveElementsOf(param1:Dictionary, param2:int, param3:int, param4:int) : void
      {
         var _loc6_:int = 0;
         var _loc7_:* = undefined;
         var _loc8_:BuildingReference = null;
         var _loc5_:int = param3 - 1;
         while(_loc5_ <= param3 + 1)
         {
            _loc6_ = param4 - 1;
            while(_loc6_ <= param4 + 1)
            {
               if(!(_loc5_ < 0 || _loc6_ < 0 || _loc5_ >= Config.EI_MAP_WIDTH || _loc6_ >= Config.EI_MAP_HEIGHT || _loc5_ == param3 && _loc6_ == param4))
               {
                  _loc7_ = Base.Main.tileArray[_loc6_ * Config.EI_MAP_WIDTH + _loc5_];
                  if(_loc7_ is BuildingReference)
                  {
                     _loc8_ = BuildingReference(_loc7_);
                     if(_loc8_ != null && _loc8_.building.subcat_functional == param2 && param1[_loc8_] == null)
                     {
                        param1[_loc8_] = _loc8_;
                        this.findRecursiveElementsOf(param1,param2,_loc5_,_loc6_);
                     }
                  }
               }
               _loc6_++;
            }
            _loc5_++;
         }
      }
      
      public function refreshTotalPlayerUnits() : void
      {
         var _loc3_:int = 0;
         var _loc4_:int = 0;
         var _loc8_:Object = null;
         var _loc9_:IsoBuilding = null;
         var _loc10_:Array = null;
         var _loc11_:Object = null;
         var _loc1_:Dictionary = new Dictionary();
         var _loc2_:Array = new Array();
         var _loc5_:Array = Base.Iso.arPlayerUnits;
         _loc4_ = int(_loc5_.length);
         _loc3_ = 0;
         while(_loc3_ < _loc4_)
         {
            if(!IsoUnit(_loc5_[_loc3_]).summoned)
            {
               _loc2_.push(IsoUnit(_loc5_[_loc3_]).buildingReference.building.id);
            }
            _loc3_++;
         }
         var _loc6_:Vector.<int> = Base.Main.warehousedUnits;
         _loc4_ = int(_loc6_.length);
         _loc3_ = 0;
         while(_loc3_ < _loc4_)
         {
            _loc2_.push(_loc6_[_loc3_]);
            _loc3_++;
         }
         var _loc7_:Object = Base.Main.storedArray;
         for(_loc8_ in _loc7_)
         {
            _loc4_ = int(_loc7_[_loc8_]);
            _loc3_ = 0;
            while(_loc3_ < _loc4_)
            {
               _loc2_.push(_loc8_);
               _loc3_++;
            }
         }
         _loc10_ = new Array();
         for each(_loc11_ in Base.Main.buildingArray)
         {
            if(_loc11_.mc != null && _loc11_.mc is IsoBuilding)
            {
               _loc9_ = IsoBuilding(_loc11_.mc);
               _loc4_ = int(_loc9_.vUnitsContained.length);
               if(_loc4_ > 0)
               {
                  _loc3_ = 0;
                  while(_loc3_ < _loc4_)
                  {
                     _loc2_.push(IsoUnit(_loc9_.vUnitsContained[_loc3_]).buildingReference.building.id);
                     _loc3_++;
                  }
               }
            }
         }
         _loc4_ = int(_loc2_.length);
         _loc3_ = 0;
         while(_loc3_ < _loc4_)
         {
            _loc1_[_loc2_[_loc3_]] = _loc1_[_loc2_[_loc3_]] == null ? 1 : _loc1_[_loc2_[_loc3_]] + 1;
            _loc3_++;
         }
         Base.Iso.dTotalPlayerUnits = _loc1_;
      }
      
      public function getLimitFromDragon(param1:IsoInteractiveElement) : String
      {
         var _loc2_:String = "";
         switch(param1.iID)
         {
            case Constants.ID_UNIT_DRAGON_RED_BIG_PLAYER_DJ:
            case Constants.ID_UNIT_BLACK_DRAGON_DJ:
            case Constants.ID_UNIT_DOUBLE_HEAD_DRAGON_2_DJ:
            case Constants.ID_UNIT_INFERNAL_DRAGON_DJ:
            case Constants.ID_UNIT_RUBIES_DRAGON_DJ:
            case Constants.ID_UNIT_VULCANO_DRAGON_DJ:
            case Constants.ID_UNIT_RED_BAHAMUT_DJ:
               _loc2_ = "limitDamage";
               break;
            case Constants.ID_UNIT_GOLDEN_DRAGON_DJ:
            case Constants.ID_UNIT_CRYSTAL_DRAGON_DJ:
            case Constants.ID_UNIT_ANGELICAL_DRAGON_DJ:
            case Constants.ID_UNIT_BAHAMUT_DRAGON_DJ:
               _loc2_ = "limitHeal";
               break;
            case Constants.ID_UNIT_LIGHTNING_DRAGON_DJ:
            case Constants.ID_UNIT_SAYAN_DRAGON_DJ:
            case Constants.ID_UNIT_DOUBLE_HEAD_DRAGON_DJ:
            case Constants.ID_UNIT_DRAGON_PUNK_DJ:
            case Constants.ID_UNIT_FURIOUS_BULL_DRAGON_DJ:
            case Constants.ID_UNIT_DEATH_DRAGON_DJ:
               _loc2_ = "limitStomp";
               break;
            case Constants.ID_UNIT_DRAGON_HUNTER_1:
            case Constants.ID_UNIT_DRAGON_HUNTER_2:
            case Constants.ID_UNIT_DRAGON_HUNTER_3:
            case Constants.ID_UNIT_ANGELICAL_SUPER_HEALER:
               _loc2_ = "limitSpecial";
         }
         return _loc2_;
      }
   }
}

namespace namespace1 = "_-6g";
