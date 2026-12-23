package core.attacks.specials
{
   import core.attacks.AbstractSpecialAttack;
   import core.isoengine.IsoSpecialUnit;
   import core.isoengine.delegates.AbstractDelegate;
   
   public class SpawnMinionSpecialAttack extends AbstractSpecialAttack
   {
      
      private var minionId:int;
      
      private var numMinions:int;
      
      public function SpawnMinionSpecialAttack(param1:IsoSpecialUnit, param2:int, param3:int, param4:int = 4)
      {
         super(param1);
         this.minionId = param2;
         this.numMinions = param3;
         selfSpecialUnit.maxMinionsToSpawn = param4;
      }
      
      override public function execute() : void
      {
         AbstractDelegate(self.delegate).spawnMinions(this.minionId,this.numMinions);
      }
   }
}

