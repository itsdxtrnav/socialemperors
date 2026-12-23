package quest.survival
{
   import core.Constants;
   import quest.QuestSurvival;
   
   public class QuestSurvivalMap5 extends QuestSurvival
   {
      
      public function QuestSurvivalMap5()
      {
         QUEST_NUM = 4;
         super();
         TYPE_ID = Constants.QUEST_ISLA_SURVIVAL_MAP5;
      }
      
      override protected function createArrayEnemyIds() : void
      {
         arrEnemiesDefinition = new Array();
         arrEnemiesDefinition[0] = new Array();
         arrEnemiesDefinition[0]["units"] = [621,622,624,625];
         arrEnemiesDefinition[0]["time"] = 20;
         arrEnemiesDefinition[0]["numUnits"] = 8;
         arrEnemiesDefinition[0]["bossStatus"] = false;
         arrEnemiesDefinition[0]["spawns"] = 4;
         arrEnemiesDefinition[1] = new Array();
         arrEnemiesDefinition[1]["units"] = [623];
         arrEnemiesDefinition[1]["time"] = 5;
         arrEnemiesDefinition[1]["timeUnits"] = 20;
         arrEnemiesDefinition[1]["numUnits"] = 1;
         arrEnemiesDefinition[1]["bossStatus"] = true;
         arrEnemiesDefinition[1]["spawns"] = 1;
         arrEnemiesDefinition[2] = new Array();
         arrEnemiesDefinition[2]["units"] = [632,633,662,626,627,628,629];
         arrEnemiesDefinition[2]["time"] = 15;
         arrEnemiesDefinition[2]["numUnits"] = 8;
         arrEnemiesDefinition[2]["bossStatus"] = false;
         arrEnemiesDefinition[2]["spawns"] = 4;
         arrEnemiesDefinition[3] = new Array();
         arrEnemiesDefinition[3]["units"] = [635];
         arrEnemiesDefinition[3]["time"] = 5;
         arrEnemiesDefinition[3]["timeUnits"] = 20;
         arrEnemiesDefinition[3]["numUnits"] = 1;
         arrEnemiesDefinition[3]["bossStatus"] = true;
         arrEnemiesDefinition[3]["spawns"] = 1;
         arrEnemiesDefinition[4] = new Array();
         arrEnemiesDefinition[4]["units"] = [655,662,660,661];
         arrEnemiesDefinition[4]["time"] = 10;
         arrEnemiesDefinition[4]["numUnits"] = 8;
         arrEnemiesDefinition[4]["bossStatus"] = false;
         arrEnemiesDefinition[4]["spawns"] = 4;
         arrEnemiesDefinition[5] = new Array();
         arrEnemiesDefinition[5]["units"] = [684];
         arrEnemiesDefinition[5]["time"] = 5;
         arrEnemiesDefinition[5]["timeUnits"] = 20;
         arrEnemiesDefinition[5]["numUnits"] = 1;
         arrEnemiesDefinition[5]["bossStatus"] = true;
         arrEnemiesDefinition[5]["spawns"] = 1;
         arrEnemiesDefinition[6] = new Array();
         arrEnemiesDefinition[6]["units"] = [699,700,701,702,704,705,703];
         arrEnemiesDefinition[6]["time"] = 6;
         arrEnemiesDefinition[6]["numUnits"] = 8;
         arrEnemiesDefinition[6]["bossStatus"] = false;
         arrEnemiesDefinition[6]["spawns"] = 4;
         arrEnemiesDefinition[7] = new Array();
         arrEnemiesDefinition[7]["units"] = [711,724,736];
         arrEnemiesDefinition[7]["time"] = 5;
         arrEnemiesDefinition[7]["timeUnits"] = 20;
         arrEnemiesDefinition[7]["numUnits"] = 3;
         arrEnemiesDefinition[7]["bossStatus"] = true;
         arrEnemiesDefinition[7]["spawns"] = 1;
         arrEnemiesDefinition[8] = new Array();
         arrEnemiesDefinition[8]["units"] = [748,749,750,751,752,753];
         arrEnemiesDefinition[8]["time"] = 4;
         arrEnemiesDefinition[8]["numUnits"] = 8;
         arrEnemiesDefinition[8]["bossStatus"] = false;
         arrEnemiesDefinition[8]["spawns"] = 4;
         arrEnemiesDefinition[9] = new Array();
         arrEnemiesDefinition[9]["units"] = [744,755,765];
         arrEnemiesDefinition[9]["time"] = 5;
         arrEnemiesDefinition[9]["timeUnits"] = 20;
         arrEnemiesDefinition[9]["numUnits"] = 3;
         arrEnemiesDefinition[9]["bossStatus"] = true;
         arrEnemiesDefinition[9]["spawns"] = 1;
         arrEnemiesDefinition[10] = new Array();
         arrEnemiesDefinition[10]["units"] = [743];
         arrEnemiesDefinition[10]["time"] = 3;
         arrEnemiesDefinition[10]["numUnits"] = 5;
         arrEnemiesDefinition[10]["bossStatus"] = false;
         arrEnemiesDefinition[10]["spawns"] = 1000;
      }
      
      override public function getTerrainTileId() : int
      {
         return Constants.ID_LAND_SELVA;
      }
      
      override protected function get arr() : Array
      {
         return [10,6,6,6,11,8,3,3,3,9,8,3,3,3,9,8,3,3,3,9,12,7,7,7,13];
      }
   }
}

