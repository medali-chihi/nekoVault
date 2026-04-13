package com.ecommerce.config;

import com.ecommerce.entity.Category;
import com.ecommerce.entity.Product;
import com.ecommerce.entity.Role;
import com.ecommerce.entity.User;
import com.ecommerce.repository.CategoryRepository;
import com.ecommerce.repository.ProductRepository;
import com.ecommerce.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final CategoryRepository categoryRepository;
    private final ProductRepository productRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.findByEmail("admin@anime-store.com").isEmpty()) {
            userRepository.save(User.builder()
                    .name("Admin")
                    .email("admin@anime-store.com")
                    .password(passwordEncoder.encode("admin123"))
                    .role(Role.ADMIN)
                    .build());
        }

        // Ensure superadmin exists — create or upgrade existing account
        userRepository.findByEmail("superadmin@anime-store.com").ifPresentOrElse(
            existing -> {
                if (existing.getRole() != Role.SUPERADMIN) {
                    existing.setRole(Role.SUPERADMIN);
                    userRepository.save(existing);
                }
            },
            () -> userRepository.save(User.builder()
                    .name("Super Admin")
                    .email("superadmin@anime-store.com")
                    .password(passwordEncoder.encode("super123"))
                    .role(Role.SUPERADMIN)
                    .build())
        );

        if (categoryRepository.count() == 0) {
            Category manga      = categoryRepository.save(Category.builder().name("Manga Books").build());
            Category figures    = categoryRepository.save(Category.builder().name("Anime Figures").build());
            Category posters    = categoryRepository.save(Category.builder().name("Posters").build());
            Category accessories = categoryRepository.save(Category.builder().name("Accessories").build());
            Category collectibles = categoryRepository.save(Category.builder().name("Collectibles").build());

            productRepository.saveAll(List.of(

                // ── MANGA BOOKS ──────────────────────────────────────────────
                Product.builder().name("Naruto Vol. 1 — Enter Naruto Uzumaki")
                    .description("The very first volume of Masashi Kishimoto's legendary ninja saga. Follow young Naruto as he dreams of becoming Hokage in the Hidden Leaf Village.")
                    .price(new BigDecimal("9.99")).category(manga)
                    .imageUrl("https://images.unsplash.com/photo-1612178537253-bccd437b730e?w=800&q=80").build(),

                Product.builder().name("One Piece Vol. 1 — Romance Dawn")
                    .description("Eiichiro Oda's masterpiece begins here. Monkey D. Luffy sets sail to find the legendary One Piece treasure and become King of the Pirates.")
                    .price(new BigDecimal("9.99")).category(manga)
                    .imageUrl("https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&q=80").build(),

                Product.builder().name("Attack on Titan Vol. 1 — To You, 2000 Years Later")
                    .description("Hajime Isayama's dark masterpiece. Humanity cowers behind walls as giant Titans roam the earth — until the day the walls fall.")
                    .price(new BigDecimal("10.99")).category(manga)
                    .imageUrl("https://images.unsplash.com/photo-1560169897-fc0cdbdfa4d5?w=800&q=80").build(),

                Product.builder().name("Demon Slayer Vol. 1 — Cruelty")
                    .description("Koyoharu Gotouge's breathtaking series. Tanjiro Kamado becomes a demon slayer after his family is slaughtered and his sister turned into a demon.")
                    .price(new BigDecimal("9.99")).category(manga)
                    .imageUrl("https://images.unsplash.com/photo-1614583225154-5fcdda07019e?w=800&q=80").build(),

                Product.builder().name("My Hero Academia Vol. 1 — Izuku Midoriya: Origin")
                    .description("Kōhei Horikoshi's superhero epic. In a world where 80% of people have superpowers, one quirkless boy dreams of becoming the greatest hero.")
                    .price(new BigDecimal("9.99")).category(manga)
                    .imageUrl("https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=800&q=80").build(),

                Product.builder().name("Fullmetal Alchemist Vol. 1")
                    .description("Hiromu Arakawa's acclaimed series about two brothers who use alchemy to try to resurrect their dead mother — with devastating consequences.")
                    .price(new BigDecimal("10.99")).category(manga)
                    .imageUrl("https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&q=80").build(),

                Product.builder().name("Death Note Vol. 1 — Boredom")
                    .description("Tsugumi Ohba & Takeshi Obata's psychological thriller. A high school student finds a supernatural notebook that kills anyone whose name is written in it.")
                    .price(new BigDecimal("9.99")).category(manga)
                    .imageUrl("https://images.unsplash.com/photo-1589998059171-988d887df646?w=800&q=80").build(),

                Product.builder().name("Jujutsu Kaisen Vol. 1 — Ryomen Sukuna")
                    .description("Gege Akutami's dark fantasy. Yuji Itadori swallows a cursed finger and becomes host to the most powerful curse in existence.")
                    .price(new BigDecimal("10.99")).category(manga)
                    .imageUrl("https://images.unsplash.com/photo-1612178537253-bccd437b730e?w=800&q=80").build(),

                Product.builder().name("Sword Art Online: Aincrad Vol. 1")
                    .description("Reki Kawahara's light novel adaptation. Ten thousand players are trapped in a virtual reality MMORPG where death in-game means death in real life.")
                    .price(new BigDecimal("12.99")).category(manga)
                    .imageUrl("https://images.unsplash.com/photo-1578632767115-351597cf2477?w=800&q=80").build(),

                Product.builder().name("Tokyo Ghoul Vol. 1")
                    .description("Sui Ishida's horror manga. College student Ken Kaneki barely survives an encounter with a ghoul and wakes up as a half-ghoul himself.")
                    .price(new BigDecimal("9.99")).category(manga)
                    .imageUrl("https://images.unsplash.com/photo-1560169897-fc0cdbdfa4d5?w=800&q=80").build(),

                Product.builder().name("Hunter x Hunter Vol. 1")
                    .description("Yoshihiro Togashi's adventure manga. Young Gon Freecss discovers his father is a legendary Hunter and sets out to follow in his footsteps.")
                    .price(new BigDecimal("9.99")).category(manga)
                    .imageUrl("https://images.unsplash.com/photo-1544947950-fa07a98d237f?w=800&q=80").build(),

                Product.builder().name("Bleach Vol. 1 — Death & Strawberry")
                    .description("Tite Kubo's Soul Reaper saga begins. Ichigo Kurosaki accidentally absorbs the powers of Soul Reaper Rukia Kuchiki and must take on her duties.")
                    .price(new BigDecimal("9.99")).category(manga)
                    .imageUrl("https://images.unsplash.com/photo-1589998059171-988d887df646?w=800&q=80").build(),

                // ── ANIME FIGURES ─────────────────────────────────────────────
                Product.builder().name("Naruto Uzumaki — Sage Mode Figure")
                    .description("Premium 1/8 scale PVC figure of Naruto in Sage Mode. Highly detailed sculpt with dynamic wind-effect base. 28cm tall. Collector's edition.")
                    .price(new BigDecimal("89.99")).category(figures)
                    .imageUrl("https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=800&q=80").build(),

                Product.builder().name("Levi Ackerman — Survey Corps Figure")
                    .description("Humanity's strongest soldier in 1/7 scale. Levi mid-combat with ODM gear deployed, blades gleaming. Stunning detail on the Scout Regiment cloak.")
                    .price(new BigDecimal("109.99")).category(figures)
                    .imageUrl("https://images.unsplash.com/photo-1610190348760-291cac242559?w=800&q=80").build(),

                Product.builder().name("Nezuko Kamado — Demon Form Figure")
                    .description("Nezuko in her awakened demon form, 1/8 scale. Pink kimono with flame effects, bamboo muzzle, and glowing pink eyes. Stunning display piece.")
                    .price(new BigDecimal("94.99")).category(figures)
                    .imageUrl("https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=800&q=80").build(),

                Product.builder().name("Deku — One For All: Full Cowl Figure")
                    .description("Izuku Midoriya channeling 100% One For All. Lightning crackles around him in this dynamic 1/8 scale figure. Includes alternate expression face plate.")
                    .price(new BigDecimal("99.99")).category(figures)
                    .imageUrl("https://images.unsplash.com/photo-1610190348760-291cac242559?w=800&q=80").build(),

                Product.builder().name("Roronoa Zoro — Three Sword Style Figure")
                    .description("Zoro mid-Santoryu stance, 1/7 scale. Three katanas drawn, scar across his chest, bandana around his arm. A must-have for any One Piece fan.")
                    .price(new BigDecimal("119.99")).category(figures)
                    .imageUrl("https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=800&q=80").build(),

                Product.builder().name("Rem — Re:Zero Figure")
                    .description("Rem in her maid uniform, 1/7 scale by Good Smile Company. Soft expression, morning star weapon, and intricate lace details. Fan favourite.")
                    .price(new BigDecimal("129.99")).category(figures)
                    .imageUrl("https://images.unsplash.com/photo-1610190348760-291cac242559?w=800&q=80").build(),

                Product.builder().name("Gojo Satoru — Infinity Figure")
                    .description("The strongest jujutsu sorcerer, 1/8 scale. Blindfold removed, six eyes glowing, Infinity barrier shimmering around him. Jaw-dropping sculpt.")
                    .price(new BigDecimal("114.99")).category(figures)
                    .imageUrl("https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=800&q=80").build(),

                Product.builder().name("Mikasa Ackerman — Titan Slayer Figure")
                    .description("Mikasa in full Survey Corps gear, ODM blades extended. 1/8 scale with incredible fabric-effect cloak and detailed facial sculpt. 24cm tall.")
                    .price(new BigDecimal("104.99")).category(figures)
                    .imageUrl("https://images.unsplash.com/photo-1610190348760-291cac242559?w=800&q=80").build(),

                Product.builder().name("Tanjiro Kamado — Water Breathing Figure")
                    .description("Tanjiro mid-Water Breathing technique, water swirling around his blade. 1/8 scale with translucent water effect parts. Stunning shelf centrepiece.")
                    .price(new BigDecimal("97.99")).category(figures)
                    .imageUrl("https://images.unsplash.com/photo-1566576912321-d58ddd7a6088?w=800&q=80").build(),

                Product.builder().name("Luffy — Gear Fifth Figure")
                    .description("Monkey D. Luffy in his legendary Gear Fifth form. White hair, laughing expression, clouds of freedom around him. 1/7 scale limited edition.")
                    .price(new BigDecimal("134.99")).category(figures)
                    .imageUrl("https://images.unsplash.com/photo-1610190348760-291cac242559?w=800&q=80").build(),

                // ── POSTERS ───────────────────────────────────────────────────
                Product.builder().name("Naruto — Hokage Legacy Poster")
                    .description("All seven Hokage of the Hidden Leaf Village in one epic A2 print. Matte finish, vibrant colours, ready to frame. 42×59cm.")
                    .price(new BigDecimal("14.99")).category(posters)
                    .imageUrl("https://images.unsplash.com/photo-1618336753974-bbdcbd38ae43?w=800&q=80").build(),

                Product.builder().name("One Piece — Straw Hat Crew Poster")
                    .description("The full Straw Hat crew post-timeskip in a stunning panoramic A2 print. Luffy front and centre, crew assembled. Glossy finish.")
                    .price(new BigDecimal("14.99")).category(posters)
                    .imageUrl("https://images.unsplash.com/photo-1618336753974-bbdcbd38ae43?w=800&q=80").build(),

                Product.builder().name("Attack on Titan — Survey Corps Poster")
                    .description("Iconic Survey Corps wings of freedom emblem with Levi, Eren, and Mikasa. Dark atmospheric art style. A2 matte print, 42×59cm.")
                    .price(new BigDecimal("14.99")).category(posters)
                    .imageUrl("https://images.unsplash.com/photo-1618336753974-bbdcbd38ae43?w=800&q=80").build(),

                Product.builder().name("Demon Slayer — Hashira Poster")
                    .description("All nine Hashira of the Demon Slayer Corps in a breathtaking group illustration. Premium A1 print with metallic ink accents. 59×84cm.")
                    .price(new BigDecimal("19.99")).category(posters)
                    .imageUrl("https://images.unsplash.com/photo-1618336753974-bbdcbd38ae43?w=800&q=80").build(),

                Product.builder().name("My Hero Academia — Plus Ultra Poster")
                    .description("Class 1-A assembled in hero costumes with All Might looming behind them. Motivational 'Plus Ultra' typography. A2 glossy print.")
                    .price(new BigDecimal("14.99")).category(posters)
                    .imageUrl("https://images.unsplash.com/photo-1618336753974-bbdcbd38ae43?w=800&q=80").build(),

                Product.builder().name("Jujutsu Kaisen — Cursed Energy Poster")
                    .description("Yuji, Megumi, and Nobara surrounded by cursed energy in a neon-drenched art print. A2 matte finish. Perfect for any JJK fan's room.")
                    .price(new BigDecimal("14.99")).category(posters)
                    .imageUrl("https://images.unsplash.com/photo-1618336753974-bbdcbd38ae43?w=800&q=80").build(),

                Product.builder().name("Dragon Ball Z — Super Saiyan Poster")
                    .description("Goku, Vegeta, Gohan, and Trunks all in Super Saiyan form. Golden auras blazing. Classic DBZ art style on A2 glossy paper.")
                    .price(new BigDecimal("14.99")).category(posters)
                    .imageUrl("https://images.unsplash.com/photo-1618336753974-bbdcbd38ae43?w=800&q=80").build(),

                Product.builder().name("Tokyo Ghoul — Kaneki Mask Poster")
                    .description("Ken Kaneki in his iconic half-mask, kagune extended, red eye glowing. Minimalist black and white with red accents. A2 matte print.")
                    .price(new BigDecimal("14.99")).category(posters)
                    .imageUrl("https://images.unsplash.com/photo-1618336753974-bbdcbd38ae43?w=800&q=80").build(),

                // ── ACCESSORIES ───────────────────────────────────────────────
                Product.builder().name("Akatsuki Cloud Enamel Pin Set")
                    .description("Set of 6 hard enamel pins featuring Akatsuki members: Itachi, Pain, Konan, Kisame, Deidara, and Sasori. Gold plating, rubber clutch backs.")
                    .price(new BigDecimal("18.99")).category(accessories)
                    .imageUrl("https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80").build(),

                Product.builder().name("Demon Slayer Breathing Styles Keychain Set")
                    .description("Set of 5 acrylic keychains: Water, Flame, Thunder, Wind, and Stone breathing. Double-sided print, 6cm each. Perfect bag charms.")
                    .price(new BigDecimal("15.99")).category(accessories)
                    .imageUrl("https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80").build(),

                Product.builder().name("One Piece Straw Hat Replica")
                    .description("Luffy's iconic straw hat, full-size wearable replica. Natural straw weave with red band. One size fits most. Perfect for cosplay or display.")
                    .price(new BigDecimal("24.99")).category(accessories)
                    .imageUrl("https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80").build(),

                Product.builder().name("Survey Corps Cloak — Attack on Titan")
                    .description("Full-size wearable Survey Corps cloak with embroidered Wings of Freedom emblem. High-quality polyester, one size fits most. Cosplay ready.")
                    .price(new BigDecimal("39.99")).category(accessories)
                    .imageUrl("https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80").build(),

                Product.builder().name("Anime Washi Tape Set — 10 Rolls")
                    .description("10 rolls of decorative washi tape featuring chibi characters from Naruto, One Piece, AoT, Demon Slayer, and MHA. 15mm wide, 10m each.")
                    .price(new BigDecimal("16.99")).category(accessories)
                    .imageUrl("https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80").build(),

                Product.builder().name("Jujutsu Kaisen Tote Bag")
                    .description("Heavy-duty canvas tote bag with Gojo Satoru's infinity symbol print. 38×42cm, reinforced handles. Perfect for school or shopping.")
                    .price(new BigDecimal("19.99")).category(accessories)
                    .imageUrl("https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80").build(),

                Product.builder().name("Naruto Headband — Hidden Leaf Village")
                    .description("Metal plate headband with Hidden Leaf Village symbol. Adjustable blue cloth band. High-quality zinc alloy plate. Cosplay essential.")
                    .price(new BigDecimal("12.99")).category(accessories)
                    .imageUrl("https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80").build(),

                Product.builder().name("Anime Character Mug — Chibi Set")
                    .description("Set of 2 ceramic mugs (350ml) featuring chibi Naruto and chibi Luffy. Dishwasher safe, microwave safe. Perfect morning coffee companion.")
                    .price(new BigDecimal("22.99")).category(accessories)
                    .imageUrl("https://images.unsplash.com/photo-1590874103328-eac38a683ce7?w=800&q=80").build(),

                // ── COLLECTIBLES ──────────────────────────────────────────────
                Product.builder().name("Naruto — Itachi Uchiha Nendoroid")
                    .description("Good Smile Company Nendoroid #1300. Itachi with three face plates, Susanoo effect parts, and crow accessories. Fully articulated. Numbered box.")
                    .price(new BigDecimal("59.99")).category(collectibles)
                    .imageUrl("https://images.unsplash.com/photo-1610190348760-291cac242559?w=800&q=80").build(),

                Product.builder().name("One Piece — Going Merry Ship Model")
                    .description("Detailed 1/144 scale model of the Going Merry. Hand-painted resin with fabric sails and rigging. 35cm long. Numbered limited edition of 500.")
                    .price(new BigDecimal("149.99")).category(collectibles)
                    .imageUrl("https://images.unsplash.com/photo-1610190348760-291cac242559?w=800&q=80").build(),

                Product.builder().name("Demon Slayer — Nichirin Blade Replica Set")
                    .description("Set of 3 mini Nichirin blade replicas: Tanjiro's black, Zenitsu's yellow, and Inosuke's indigo. Die-cast metal, 20cm each. Display stand included.")
                    .price(new BigDecimal("49.99")).category(collectibles)
                    .imageUrl("https://images.unsplash.com/photo-1610190348760-291cac242559?w=800&q=80").build(),

                Product.builder().name("Attack on Titan — ODM Gear Replica")
                    .description("Detailed replica of the Omni-Directional Mobility Gear. Die-cast metal and ABS plastic. Wearable harness included. 1:1 scale prop replica.")
                    .price(new BigDecimal("189.99")).category(collectibles)
                    .imageUrl("https://images.unsplash.com/photo-1610190348760-291cac242559?w=800&q=80").build(),

                Product.builder().name("Death Note — Replica Notebook")
                    .description("Full-size replica of the Death Note with 'How to Use' rules printed inside. Black faux-leather cover, 240 pages. Comes with a white feather quill.")
                    .price(new BigDecimal("29.99")).category(collectibles)
                    .imageUrl("https://images.unsplash.com/photo-1610190348760-291cac242559?w=800&q=80").build(),

                Product.builder().name("My Hero Academia — All Might Nendoroid")
                    .description("Good Smile Company Nendoroid of All Might in his hero form. Three face plates, power effect parts, and United States of Smash pose. Numbered.")
                    .price(new BigDecimal("54.99")).category(collectibles)
                    .imageUrl("https://images.unsplash.com/photo-1610190348760-291cac242559?w=800&q=80").build(),

                Product.builder().name("Dragon Ball — Dragon Radar Replica")
                    .description("Functional replica of Bulma's Dragon Radar. LED screen, authentic beeping sounds, and rotating antenna. Runs on AAA batteries. Collector's item.")
                    .price(new BigDecimal("34.99")).category(collectibles)
                    .imageUrl("https://images.unsplash.com/photo-1610190348760-291cac242559?w=800&q=80").build(),

                Product.builder().name("Jujutsu Kaisen — Ryomen Sukuna Mask")
                    .description("Hand-painted resin mask of Ryomen Sukuna's face with tattoo markings. Wall-mountable display piece. 25cm wide. Limited run of 300 units.")
                    .price(new BigDecimal("69.99")).category(collectibles)
                    .imageUrl("https://images.unsplash.com/photo-1610190348760-291cac242559?w=800&q=80").build()

            ));
        }
    }
}
