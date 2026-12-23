package core.isoengine.delegates
{
   public class MedievalSamuraiDelegate extends AbstractDelegate
   {
      
      public function MedievalSamuraiDelegate()
      {
         super();
      }
      
      override public function get rangedMelee() : Boolean
      {
         return true;
      }
   }
}

