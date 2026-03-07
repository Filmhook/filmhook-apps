import React, { useContext, useState } from 'react';
import { StyleSheet } from 'react-native';
import { ThemeContext } from '../../theme/ThemeProvider';
import { ScrollView, Text, TouchableOpacity, View } from '../../components/themed';

const PromoteAgreement = ({ navigation }) => {
  const agreed = false;
  const [showFullList, setShowFullList] = useState(false);
  const [needsListTrunc] = useState(true);

  const handleAgree = () => {
    navigation.navigate('CreatePromotePost');
  };

  const { backgroundColor, color } = useContext(ThemeContext);

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={[styles.scrollContent, { backgroundColor }]}>
        <Text style={[styles.header, { color }]}>Terms & Conditions</Text>

        <Text style={[styles.paragraph, { color }]}>
          Welcome to Filmhook’s Promote Feature — a service provided by Film-hook Mediaapps Pvt Ltd that helps creators,
          businesses, brands, and professionals promote their products/profiles and services through targeted advertising campaigns.
        </Text>

        <Text style={[styles.paragraph, { color }]}>
          By using this service, you agree to this Promote Advertisement Agreement (“Agreement”),
          which explains how Film-hook Mediaapps Pvt Ltd (“Filmhook,” “we,” or “us”) manages and delivers your ad campaigns and your responsibilities as a promoter or advertiser.
        </Text>

        <Text style={[styles.bold, { color }]}>PURPOSE</Text>
        <Text style={[styles.paragraph, { color }]}>
          This Agreement outlines the terms and conditions under which Film-hook Mediaapps Pvt Ltd
          provides advertising and promotional services to you (“Advertiser” or “User”) via the Filmhook app.
        </Text>

        <Text style={[styles.paragraph, { color }]}>
          The purpose is to promote your brand, services, or creative content
          through advertising campaigns that comply with all applicable laws, advertising regulations, and Filmhook community standards.
        </Text>

        <Text style={[styles.bold, { color }]}>1. Overview</Text>

        <Text style={styles.filmHookParagraph}>
          Film-hook Apps provides a platform for users to promote professional and business-related posts.
          Promotion features allow content visibility across verified users and targeted audiences. Eligible

        </Text>

        <View style={styles.promoterContainer}>
          <Text style={styles.promoterText} >Promoters include:</Text>
          {needsListTrunc && (
            <TouchableOpacity onPress={() => setShowFullList(!showFullList)} style={styles.seeMoreBtn}>
              <Text style={styles.seeMoreText}>
                See {showFullList ? 'less' : 'more'}
              </Text>
            </TouchableOpacity>
          )}
        </View>



        {
          showFullList && (
            <>
              <Text style={[styles.paragraph, { color }]}>
                {'\n'}
                • Auditions, Casting Calls, and Talent Showcases – opportunities for actors, models, voice artists, and
                performers across media or film, television, theatre, and digital platforms.
                {'\n'}
                {'\n'}
                • Job Listings and Hiring Campaigns – recruitment promotions for roles in media, production, design, marketing, corporate, and technical industries.
                {'\n'}
                {'\n'}
                • Production Projects and Crew Hiring – announcements related to media or film, ad, and media production projects,
                including crew recruitment and collaboration updates.
                {'\n'}
                {'\n'}
                • Shooting Locations, Marketplace, and Project Updates – listings or
                advertisements for production locations, rental spaces, and marketplace promotions for media and business-related services.
                {'\n'}
                {'\n'}
                • Videos, Photos, Reels, and Multimedia Content – creative or promotional content aimed at increasing visibility for individuals, brands, or organizations.
                {'\n'}
                {'\n'}
                • Business Promotions, Marketing, and PR Campaigns – advertisements or announcements for companies, entrepreneurs, or agencies to promote their services, products, or campaigns.
                {'\n'}
                {'\n'}
                • Sales Campaigns, E-commerce Listings, and Brand Launches – product advertisements, store promotions, limited-time offers, and digital marketplace listings.
                {'\n'}
                {'\n'}
                • Workshops, Masterclasses, and Training Programs – educational and skill-development sessions for professionals, creators, and learners across all sectors.
                {'\n'}
                {'\n'}
                • Digital Events, Webinars, and Screenings – online conferences, live events, product showcases, and media or film/TV/web content screenings.
                {'\n'}
                {'\n'}
                • Merchandise Sales and Crowdfunding Campaigns – promotional activities for branded merchandise, fundraising initiatives, and creative project sponsorships.
                {'\n'}
                {'\n'}
                The platform ensures secure, professional, and lawful promotion while providing analytics and visibility insights.
              </Text>
              <Text style={[styles.bold, { color }]}>2. User Eligibility</Text>

              <Text style={[styles.paragraph, { color }]}>
                • Verified Users Only: Users must verify their identity, company registration, or industry credentials.
                {'\n'}
                • Authorized Purposes: Promotions must be for legal, ethical, and professional activities.
                {'\n'}
                • No Unauthorized Use: Users without verification or unauthorized/out of Film-hook intent cannot promote content.
              </Text>

              <Text style={[styles.bold, { color }]}>3. Content Guidelines</Text>
              <Text style={[styles.paragraph, { color }]}>
                Prohibited Content:
                {'\n'}
                • False, misleading, or deceptive content
                {'\n'}
                • Obscene, sexually explicit, or pornographic material
                {'\n'}
                • Defamatory, abusive, or threatening content
                {'\n'}
                • Promotions that incite hate, violence, or discrimination
                {'\n'}
                • Fraudulent, illegal, or unethical campaigns
                {'\n'}
                • Unauthorized use of copyrighted, trademarked, or patented materials
                {'\n'}
                Additional Restrictions:
                {'\n'}
                • No spamming, mass messaging, or automated bots to manipulate metrics
                {'\n'}
                • No impersonation of individuals, organizations, or brands
                {'\n'}
                • No unauthorized promotions of political, religious, or sensitive campaigns
              </Text>

              <Text style={[styles.bold, { color }]}>Expanded Promotion Categories:</Text>
              <Text style={[styles.paragraph, { color }]}>
                Filmhook Apps supports a wide range of promotional, marketing, and visibility campaigns designed to empower individuals,
                businesses, creators, and organizations across entertainment, media, and commercial industries.
              </Text>
              <Text style={[styles.paragraph, { color }]}>
                Each category serves a specific purpose and must comply with Filmhook’s Advertising Policy,
                Community Guidelines, and Indian advertising standards (as outlined by the Advertising Standards
                Council of India (ASCI) and the Information Technology Act, 2000).
              </Text>


              <Text style={[styles.paragraph, { color }]}>
                Council of India (ASCI) and the Information Technology Act, 2000).

                {'\n'}
                1. Media or Film/TV/web series promotions
                {'\n'}
                2. Music, dance, theatre, and performing arts events
                {'\n'}
                3. Influencer campaigns and brand collaborations
                {'\n'}
                4. Career guidance, mentorship, and training sessions
                {'\n'}
                5. Social initiatives, NGO campaigns, and community events
                {'\n'}
                Below are the officially supported categories:
                {'\n'}
                1. Media, Film, and Web Series Promotions
                {'\n'}
                Promotional activities that focus on the release, marketing, or visibility of:
                {'\n'}
                • Movies, TV Drama Shows, Web Series, Documentaries, News Reporters, Ads Industry and Modeling Industry.
                {'\n'}
                • Trailers, teasers, posters, and promotional campaigns for upcoming productions.
                {'\n'}
                • Production banners, OTT content, and independent media houses.
                {'\n'}
                • Publicity drives for film festivals, premieres, and award events.
                {'\n'}
                Filmhook enables verified producers, studios, distributors, and creators to advertise new projects while maintaining compliance with copyright and content guidelines.
                {'\n'}
                2. Music, Dance, Theatre, and Performing Arts Events
                {'\n'}
                Covers promotions related to:
                {'\n'}
                • Live concerts, album releases, and studio collaborations.
                {'\n'}
                • Theatre performances, stage plays, and cultural programs.
                {'\n'}
                • Dance events, performances, and professional showcases.
                {'\n'}
                • Artist features, performance workshops, and talent discovery campaigns.
                {'\n'}
                All performing arts promotions must respect intellectual property, copyright, and venue rights.
                3. Influencer Campaigns and Brand Collaborations
                {'\n'}
                Designed for:
                {'\n'}
                • Influencers, creators, and social media personalities promoting partnerships, endorsements, or brand collaborations.
                {'\n'}
                • Agencies managing influencer marketing campaigns across entertainment, fashion, lifestyle, tech, and e-commerce sectors.
                {'\n'}
                • Sponsored content, affiliate promotions, and verified influencer showcases.
                {'\n'}
                All influencer promotions must disclose sponsorship or paid partnership labels in compliance with ASCI’s Influencer Advertising Guidelines (2023)
                {'\n'}
                4. Career Guidance, Mentorship, and Training Sessions
                {'\n'}
                Enables professionals and institutions to promote:
                {'\n'}
                • Skill development workshops, career coaching, and industry mentorships.
                {'\n'}
                • Portfolio development, interview preparation, and audition readiness programs.
                {'\n'}
                • Online or in-person masterclasses hosted by verified mentors, institutes, or industry experts.
                {'\n'}
                Promotions in this category must clearly disclose course fees, credentials, and contact information to ensure authenticity and transparency.
                {'\n'}
                5. Social Initiatives, NGO Campaigns, and Community Events
                {'\n'}
                Includes:
                {'\n'}
                • Social awareness drives, fundraisers, and public welfare campaigns.
                {'\n'}
                • NGO-led projects promoting education, sustainability, equality, or health causes.
                {'\n'}
                • Community-driven events, cultural celebrations, and local outreach initiatives.
                {'\n'}
                Filmhook provides visibility for verified NGOs and social organizations, ensuring that all campaigns follow ethical and verified fundraising practices under FCRA and CSR norms
                {'\n'}
                6. Auditions, Casting Calls, and Talent Showcases
                {'\n'}
                Covers opportunities for:
                {'\n'}
                • Actors, models, dancers, voice artists, and performers across film, TV, theatre, and digital platforms.
                {'\n'}
                • Verified production houses, casting agencies, and coordinators to promote openings and selection calls.
                {'\n'}
                • Talent contests, modeling shows, and open-call submissions.
                {'\n'}
                All audition-related promotions must include authentic contact details, project type, and verification credentials to prevent fraudulent activity.
                {'\n'}
                7. Job Listings and Hiring Campaigns
                {'\n'}
                Promotional content for:
                {'\n'}
                • Recruitment drives in film, production, marketing, advertising, design, and corporate sectors.
                {'\n'}
                • Freelance, full-time, or project-based job openings.
                {'\n'}
                • Verified employers and agencies posting industry opportunities.
                {'\n'}
                Job listings must comply with labour and employment regulations and not misrepresent compensation, role type, or working conditions.8. Production Projects and Crew Hiring
                {'\n'}
                Focuses on:
                {'\n'}
                • Announcements and recruitment for ongoing or upcoming productions in film, media, and advertising.
                {'\n'}
                • Collaboration updates, vendor listings, and production coordination posts.
                {'\n'}
                • Crew and technician hiring for lighting, sound, costume, direction, cinematography, and other departments.
                {'\n'}
                Such posts should clearly identify the production entity and project stage to maintain transparency.
                {'\n'}
                9. Shooting Locations, Marketplace, and Project Updates
                {'\n'}
                Covers:
                {'\n'}
                • Listings and advertisements for filming locations, studios, and rental properties.
                {'\n'}
                • Marketplace promotions for media-related services such as costumes, props, makeup, lighting, or set design.
                {'\n'}
                • Project announcements, schedule updates, and partnership opportunities.
                {'\n'}
                Marketplace listings must adhere to Filmhook Marketplace Policy, including accurate pricing, insurance, and rental conditions.
                {'\n'}
                10. Videos, Photos, Reels, and Multimedia Content
                {'\n'}
                Supports creators and brands promoting:
                {'\n'}
                • Short-form video content, photo galleries, reels, or clips.
                {'\n'}
                • Branded content and storytelling-based marketing  assets.
                {'\n'}
                • Promotional teasers and creative portfolios.
                {'\n'}
                All media uploads must respect community standards, copyright ownership, and nudity or violence restrictions under Indian digital media law.
                {'\n'}
                11. Business Promotions, Marketing, and PR Campaigns
                {'\n'}
                Ideal for:
                {'\n'}
                • Small and medium businesses (SMBs), startups, and agencies promoting products or services.
                {'\n'}
                • PR and branding campaigns for awareness, events, or partnerships.
                {'\n'}
                • Corporate communication, influencer tie-ups, and service showcases.
                {'\n'}
                All business advertisements must avoid misleading claims or comparative advertising, and follow ASCI’s Truth-in-Advertising Guidelines.
                {'\n'}
                12. Sales Campaigns, E-Commerce Listings, and Brand Launches
                {'\n'}
                Includes:
                {'\n'}
                • Product advertisements, store openings, digital product listings, and limited-time offers.
                {'\n'}
                • Online sales, brand launches, and e-commerce promotions.
                {'\n'}
                • Local or regional retailers promoting goods or services through Filmhook.
                {'\n'}
                All e-commerce campaigns must comply with the Consumer Protection (E-Commerce) Rules, 2020, ensuring accurate product information, pricing, and delivery terms.
                {'\n'}
                13. Workshops, Masterclasses, and Training Programs
                {'\n'}
                Covers:
                {'\n'}
                • Skill-based training sessions, technical workshops, and educational courses.
                {'\n'}
                • Acting, filmmaking, editing, photography, or digital marketing classes.
                {'\n'}
                • Institutional promotions and verified educator campaigns.
                {'\n'}
                Training advertisements must disclose trainer credentials, certification status, and refund terms to ensure credibility.
                {'\n'}
                14. Digital Events, Webinars, and Screenings
                {'\n'}
                Enables promotion of:
                {'\n'}
                • Virtual conferences, creative festivals, or online panels.
                {'\n'}
                • Product showcases, networking sessions, and digital screenings.
                {'\n'}
                • Hybrid events involving both online and in-person participation.
                {'\n'}
                All events must include accurate date, registration process, and organizer contact details.
                {'\n'}
                15. Merchandise Sales and Crowdfunding Campaigns
                {'\n'}
                Promotions for:
                {'\n'}
                • Creative merchandise, branded apparel, and collectibles.
                {'\n'}
                • Fundraising campaigns for film projects, events, or social causes.
                {'\n'}
                • Product pre-orders and reward-based crowdfunding drives.
                {'\n'}
                Campaigns must comply with Indian financial and fundraising regulations and clearly disclose how funds will be used.
              </Text>

              <Text style={[styles.bold, { color }]}>Category Compliance</Text>
              <Text style={[styles.paragraph, { color }]}>
                Each category above is subject to Filmhook’s:
                {'\n'}
                • Advertising Policy & Audience Targeting Guidelines
                {'\n'}
                • Refund, Payment & Cancellation Policy
                {'\n'}
                • Community Standards
                {'\n'}
                • Legal Compliance Framework under Indian IT Act, 2000
                {'\n'}
                Unauthorized or misleading promotions may lead to temporary suspension, ad removal, or permanent account termination.
                {'\n'}
                4. Legal Compliance
                {'\n'}
                All users must comply with Indian laws, including:
                {'\n'}
                Indian Penal Code (IPC) Sections:
                {'\n'}
                • 420 – Cheating and dishonestly inducing delivery of property
                {'\n'}
                • 468 & 471 – Forgery and use of forged documents
                {'\n'}
                • 499 & 500 – Defamation
                {'\n'}
                • 503 & 505 – Criminal intimidation and statements causing public mischief
                {'\n'}
                • 292, 293 – Obscenity restrictions
                {'\n'}
                Information Technology Act, 2000:
                {'\n'}
                • 66C – Identity theft
                {'\n'}
                • 66D – Cheating by personation using computer resources
                {'\n'}
                • 66E – Privacy violations
                {'\n'}
                • 66F – Cyber terrorism
                {'\n'}
                • 67 & 67A – Obscene or sexually explicit electronic material
                {'\n'}
                • 69A & 72A – Blocking access and unauthorized disclosure
                {'\n'}
                Violations may lead to content removal, account suspension, financial liability, or prosecution.
                5. Payments and Pricing
                {'\n'}
                • Promotion costs vary by performance metrics (CPC, CPM) and audience targeting.
                {'\n'}
                • Bulk promotions are charged per selected profile/post.
                {'\n'}
                • All payments are via approved channels (UPI, cards, wallets).
                {'\n'}
                • Payments are generally non-refundable, except for verified technical failures.
                {'\n'}
                • Non-payment or fraudulent activity may result in account suspension and legal action (IPC 420, IT Act 66C/D).
                {'\n'}
                6. Promotion Duration
                {'\n'}
                • Users select the start and end dates during purchase.
                {'\n'}
                • Extensions or renewals are treated as new transactions.
                {'\n'}
                • Unauthorized attempts to extend duration are prohibited.
                {'\n'}
                • Duration violations may result in account suspension and legal consequences.
                {'\n'}
                7. Visibility and Performance
                {'\n'}
                • Film-hook Apps enhances visibility but does not guarantee engagement, hires, or sales.
                {'\n'}
                • Metrics like impressions, clicks, and conversions are indicative only.
                {'\n'}
                • Users are responsible for compliance and monitoring promotion performance.
                {'\n'}
                8. Refund & Cancellation Policy
                {'\n'}
                Refund Eligibility:
                {'\n'}
                • Verified technical failures, duplicate payments, or platform errors
                {'\n'}
                • Partial campaign failures due to platform or server issues
                {'\n'}
                • Force majeure events such as natural disasters, government restrictions, or critical outages
                {'\n'}
                Refund Exclusions:
                {'\n'}
                • User errors, wrong selections, or targeting mistakes
                {'\n'}
                • Promotions removed/rejected due to policy violations, illegal content, or non-compliance
                {'\n'}
                • Cancellations after campaign launch or promotions already delivered
                {'\n'}
                • Dissatisfaction with results (views, clicks, engagement, sales)
                {'\n'}
                • Attempts to manipulate metrics or exploit platform errors
                {'\n'}
                User-Initiated Cancellation:
                {'\n'}
                • Cancel promotions before start date via the app’s “Manage Promotions” panel
                {'\n'}
                • Cancellations after campaign launch are not eligible for refunds
                {'\n'}
                • Verified technical failures may allow full refunds
                {'\n'}
                • Only cancellations via official app channels are accepted
                {'\n'}
                Platform-Initiated Cancellation:
                {'\n'}
                • Film-hook Apps may cancel/suspend promotions if content violates platform rules or Indian laws
                {'\n'}
                • Refunds considered only if issues are not caused by user actions
                {'\n'}
                Refund Process:
                {'\n'}
                • Submit claims via Help & Support → Payments → Refund Request within 7 working days
                {'\n'}
                • Verified refunds processed via original payment method in 10–15 business days
                {'\n'}
                • Users must maintain valid payment information
                {'\n'}
                Partial Refunds:
                {'\n'}
                • Partial campaign failures may qualify for proportional refunds
                {'\n'}
                • Calculated based on unexecuted portions or verified billing discrepancies
                {'\n'}
                Special Cases:
                {'\n'}
                • Campaigns halted by law, government orders, or emergencies may receive partial/full credits
                {'\n'}
                • Verified system or payment gateway failures may result in refunds
                {'\n'}
                Dispute Resolution:
                {'\n'}
                • Contact Customer Support first; escalate to Grievance Redressal Officer if unresolved
                {'\n'}
                • Persistent disputes resolved via arbitration in Bangalore under Arbitration & Conciliation Act, 1996
                {'\n'}
                • Fraudulent claims result in account suspension, permanent ban, and legal prosecution
                {'\n'}
                9. Intellectual Property
                {'\n'}
                • Users retain ownership of submitted content.
                {'\n'}
                • By promoting, users grant Film-hook Apps a non-exclusive, worldwide, royalty-free license to display, distribute, and analyze content.
                {'\n'}
                • Users must ensure rights for all third-party materials.
                {'\n'}
                • Unauthorized content may lead to removal, suspension, or legal action.
                {'\n'}
                10. Content Verification & Moderation
                {'\n'}
                • All promotions undergo pre-publication verification and continuous monitoring
                {'\n'}
                • Checks include authenticity, authorization, accuracy, and compliance
                {'\n'}
                • Users must provide identification and company credentials if requested
                {'\n'}
                • Flagged content may be reviewed, removed, or restricted
                {'\n'}
                Reporting Mechanism:
                {'\n'}
                • Report illegal or fraudulent content via the “Report Post” feature
                {'\n'}
                • Film-hook Apps cooperates with authorities (IT Act 69A & 72A, Cyber Crime Cells)
                {'\n'}
                11. Data Collection & Analytics
                {'\n'}
                • Users consent to data collection for analytics, visibility tracking, and reporting
                {'\n'}
                • Data is processed per Film-hook Apps’ Privacy Policy and IT Act 2000
                {'\n'}
                • Logs and metadata may be retained for up to 180 days for legal or compliance purposes
                {'\n'}
                12. Prohibited Actions
                {'\n'}
                Users must not:
                {'\n'}
                • Manipulate promotion metrics or fraudulently gain advantages
                {'\n'}
                • Violate platform restrictions or circumvent rules
                {'\n'}
                • Post illegal or offensive content
                {'\n'}
                • Operate multiple accounts for unfair promotion
                {'\n'}
                13. User Responsibilities
                {'\n'}
                • Submit only lawful, authorized, and ethical content
                {'\n'}
                • Ensure accuracy of all promotions
                {'\n'}
                • Cooperate with moderation, verification, and investigation processes
                {'\n'}
                • Accept Film-hook Apps’ decisions regarding removal or suspension
                {'\n'}
                14. Indemnity
                {'\n'}
                Users agree to indemnify Film-hook Apps against any claims, losses, or damages arising from their promotions or legal violations.
                {'\n'}
                15. Platform Enforcement Rights
                {'\n'}
                • Review, monitor, remove, or reject promotional content
                {'\n'}
                • Suspend or terminate accounts violating policies
                {'\n'}
                • Report violations to law enforcement authorities
                {'\n'}
                16. Advertising Policy & Audience Targeting Guidelines
                {'\n'}
                Overview:
                {'\n'}
                Film-hook Apps allows targeted promotions while maintaining ethical, legal, and safe advertising practices.
                {'\n'}
                General Standards:
                {'\n'}
                • Ads must be truthful, accurate, and comply with Indian laws
                {'\n'}
                • No deceptive, obscene, hateful, or illegal content
                {'\n'}
                • No IP infringement
                {'\n'}
                Audience Targeting:
                {'\n'}
                • Allowed: demographics, industry/profession, interests, behavioral engagement
                {'\n'}
                • Prohibited: targeting sensitive personal attributes (religion, caste, ethnicity, sexual orientation) or illegal/exploitative purposes
                {'\n'}
                Restricted Content:
                {'\n'}
                • Alcohol & tobacco, financial services, health & fitness, educational courses, recruitment, and events  are subject to additional checks and documentation
                {'\n'}
                Verification & Pre-Publication Review:
                {'\n'}
                • Film-hook Apps verifies authenticity, accuracy, and legal compliance
                {'\n'}
                • Ads failing checks may be rejected, removed, or restricted
                {'\n'}
                Prohibited Techniques:
                {'\n'}
                • Clickbait, misleading visuals, fake engagement, or automation to manipulate metrics
                {'\n'}
                • Circumventing moderation processes
                {'\n'}
                Performance & Reporting:
                {'\n'}
                • Metrics provided are indicative; outcomes are not guaranteed
                {'\n'}
                • Users must comply with targeting accuracy and platform rules
                {'\n'}
                Reporting Violations:
                {'\n'}
                • Report ads via “Report Ad” feature
                {'\n'}
                • Verified violations may result in removal, suspension, and legal reporting
                {'\n'}
                Legal Compliance:
                {'\n'}
                • IPC Sections: 420, 468, 471, 499, 500, 505, 292, 293
                {'\n'}
                • IT Act Sections: 66C, 66D, 66E, 67, 67A, 69A, 72A
                {'\n'}
                • Consumer Protection Act 2019
                {'\n'}
                User Responsibilities:
                {'\n'}
                • Submit lawful, accurate ads
                {'\n'}
                • Avoid prohibited targeting or deceptive practices
                {'\n'}
                • Cooperate with verification and moderation
                {'\n'}
                • Accept platform decisions as final
                {'\n'}
                17. Amendments
                {'\n'}
                • Film-hook Apps may update Terms & Conditions at any time
                {'\n'}
                • Continued use constitutes acceptance of updated terms
                {'\n'}
                18. Governing Law
                {'\n'}
                • These Terms are governed by the laws of India
                {'\n'}
                • Disputes resolved via arbitration in Bangalore, Karnataka, India
              </Text>
            </>
          )
        }

      </ScrollView >

      <View style={[styles.footer, { backgroundColor }]}>
        <TouchableOpacity style={styles.button} onPress={handleAgree} disabled={agreed}>
          <Text style={styles.buttonText}>AGREE & CONTINUE</Text>
        </TouchableOpacity>
      </View>
    </View >
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  scrollContent: { paddingHorizontal: 20, paddingVertical: 10, paddingBottom: 80 },
  header: {
    fontSize: 22,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 10,
    color: 'black',
  },
  paragraph: {
    fontSize: 16,
    marginBottom: 10,
    lineHeight: 20,
    color: 'gray',
    textAlign: 'justify',
    alignItems: 'center',
    fontFamily: 'Roboto'
  },
  bold: { fontWeight: 'bold', fontSize: 16, marginBottom: 10, fontFamily: 'Roboto' },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#fff',
    paddingHorizontal: 15,
    paddingVertical: 5,
    borderTopWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  button: {
    backgroundColor: '#00A2E8',
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: 'center',
    width: '60%',
  },
  seeMoreText: {
    color: '#00a2e8',
    fontSize: 14,
    textDecorationLine: 'underline'
  },
  seeMoreBtn: {
    textAlign: 'center',
    justifyContent: 'center',
    alignItems: 'center'
  },
  promoterContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between'
  },
  promoterText: {
    fontSize: 16
  },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  filmHookParagraph: {
    flexDirection: 'row',
    alignItems: 'center',
    fontSize: 16,
    lineHeight: 20,
    textAlign: 'justify',
    fontFamily: 'Roboto'
  }
});

export default PromoteAgreement;
