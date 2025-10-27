import React from 'react';
import PromoBanner from './PromoBanner';
import { ChevronRightIcon } from './icons';

interface PromotionsSectionProps {
    showTitle?: boolean;
}

const PromotionsSection: React.FC<PromotionsSectionProps> = ({ showTitle = true }) => {
  return (
    <section>
      {showTitle && (
        <div className="flex justify-between items-center mb-4">
            <h3 className="text-2xl font-bold">Promotions</h3>
            <button className="text-sm text-purple-600 hover:opacity-80 flex items-center font-semibold">
                <span>View all</span>
                <ChevronRightIcon className="w-5 h-5" />
            </button>
        </div>
      )}
      <div className="flex space-x-4 overflow-x-auto pb-4 -mb-4 scrollbar-hide -mx-4 px-4">
        <PromoBanner
          imageUrl="https://picsum.photos/seed/galaxy/600/300"
          imageAlt="Cosmic promotion"
          title={<>
            COSMIC BOOST <br />
            DAILY CASHBACK <br />
            UP TO <span className="text-purple-500 text-3xl">$25</span>
          </>}
          subtitle="PROMOTIONS. MORE"
          buttonText="Check it out"
        />
        <PromoBanner
          imageUrl="https://picsum.photos/seed/sportsbet/600/300"
          imageAlt="Weekend special bonus"
          title={<>
            WEEKEND SPECIAL <br />
            50% BONUS ON <br />
            YOUR NEXT DEPOSIT
          </>}
          subtitle="LIMITED TIME OFFER"
          buttonText="Claim Bonus"
        />
        <PromoBanner
          imageUrl="https://picsum.photos/seed/casino/600/300"
          imageAlt="Casino night promotion"
          title={<>
            CASINO NIGHT <br />
            GET 100 FREE SPINS <br />
            ON NEW SLOTS
          </>}
          subtitle="EVERY FRIDAY"
          buttonText="Play Now"
        />
      </div>
    </section>
  );
};

export default PromotionsSection;