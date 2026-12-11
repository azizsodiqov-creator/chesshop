# key: (filename prefix, kind)  kind: cut | cutw (white subject, strict) | sq (square scene, keep bg) | wide | tall | tex
M={
# bots
'bot_pip':('Baby_chick_holding','cut'),'bot_lina':('Girl_holding_chess_knight','cut'),'bot_omar':('Man_drinking_tea','cut'),'bot_mei':('Woman_with_hair_bun','cut'),
'bot_diego':('Teenage_boy_holding_soccer_ball_a655','cut'),'bot_anya':('Woman_wearing_winter_hat','cut'),'bot_kofi':('Young_man_playing_hand_drum','cut'),
'bot_rustam':('Bearded_hunter_holding_bow','cut'),'bot_elena':('Wise_woman_chess','cut'),'bot_titan':('Robot_avatar_with_glowing','cutw'),
'win_pip':('Fluffy_chick_celebrating','cut'),'win_lina':('Girl_celebrating_winning','cut'),'win_omar':('Man_celebrating_a_win','cut'),'win_mei':('Woman_celebrating_a_win_f7f9','cut'),
'win_diego':('Teenage_boy_celebrating','cut'),'win_anya':('Woman_celebrating_a_win_af63','cut'),'win_kofi':('Man_celebrating_with_hand','cut'),'win_rustam':('Bearded_hunter_celebrating','cut'),
'win_elena':('Woman_celebrating_chess_win','cut'),'win_titan':('Robot_celebrating','cutw'),
'lose_pip':('Sad_yellow_baby_chick','cut'),'lose_lina':('Sad_girl_sticker','cut'),'lose_omar':('Sad_man_holding_tea','cut'),'lose_mei':('Surprised_woman_sticker','cut'),
'lose_diego':('Teenage_boy_holding_soccer_ball_ac8b','cut'),'lose_anya':('Sad_woman_wearing_winter','cut'),'lose_kofi':('Man_holding_hand_drum','cut'),'lose_rustam':('Bearded_hunter_sticker','cut'),
'lose_elena':('Woman_chess_grandmaster_losing','cut'),'lose_titan':('Sad_robot_sticker','cutw'),
# home icons
'ic_bots':('Robot_sitting_behind','cut'),'ic_daily':('App_icon_with_chess_knight','cut'),'ic_puzzles':('Puzzle_piece_with_chess_pawn','cut'),'ic_rush':('Lightning_bolt_with_stopwatc','cut'),
'ic_online':('Globe_with_two_chess','cut'),'ic_learn':('Graduation_cap_on_chess_book','cut'),'ic_analysis':('Magnifying_glass_over_chess','cut'),'ic_arcade':('Chess_knight_jumping_tiles','cut'),
'ic_streak':('App_icon_of_orange_flame','cut'),'ic_rating':('Golden_medal_with_chess_knig','cut'),
# mascot
'm_hello':('Blue_chess_knight_waving_2533','cut'),'m_think':('Blue_chess_knight_thinking','cut'),'m_win':('Blue_chess_knight_celebratin','cut'),'m_sad':('Sad_blue_chess_knight','cut'),
'm_teach':('Blue_chess_knight_pointing','cut'),'m_wow':('Blue_chess_knight_sticker','cut'),'m_hop':('Blue_chess_knight_jumping_ce','cut'),'m_sleep':('Blue_chess_knight_sleeping_p','cut'),
'm_welcome':('Blue_chess_knight_waving_wel','cut'),'m_cards':('Blue_chess_knight_holding_cards','cut'),'m_offline':('Blue_chess_knight_losing_int','cut'),'m_loading':('Blue_knight_spinning','cut'),
'm_empty':('Blue_chess_knight_holding_bo','cut'),'m_soon':('Mascot_building_stage','cut'),'m_rate':('Mascot_holding_golden_star','cut'),'m_share':('Blue_chess_knight_sending_pl','cut'),
'm_premium':('Blue_chess_knight_wearing_ca','cut'),'m_done':('Mascot_giving_thumbs_up','cut'),'m_streaklost':('Mascot_looking_at_extinguish','cut'),'m_levelup':('Mascot_growing_taller','cut'),
'm_record':('Mascot_holding_a_medal','cut'),'m_tomorrow':('Blue_chess_knight_sleeping_d','cut'),'m_mute':('Blue_chess_knight_shushing','cut'),'m_notify':('Blue_chess_knight_ringing','cut'),
'm_gift':('Mascot_holding_gift_box','cut'),'m_unlock':('Blue_chess_knight_holding_ke','cut'),'m_time':('Blue_chess_knight_holding_st','cut'),'m_gg':('Mascot_shaking_hands_with_ro','cut'),
# badges
'b_win':('Golden_trophy_victory_badge','cut'),'b_draw':('Two_hands_shaking','cut'),'b_loss':('Cracked_chess_king','cut'),'b_bril':('Teal_gem_sticker','cut'),'b_great':('Bright_blue_star','cut'),
'b_best':('Green_star_check','cut'),'b_good':('Green_check_mark_sticker','cut'),'b_inac':('Yellow_badge_with_question','cut'),'b_mist':('Orange_warning_triangle','cut'),'b_miss':('Pink_target_arrow','cut'),
'b_blun':('Red_cartoon_bomb','cut'),'b_hint':('Yellow_light_bulb','cut'),
# pieces
'p_wK':('White_chess_king','cut'),'p_wQ':('White_chess_queen','cut'),'p_wR':('Chess_rook_piece_standing','cut'),'p_wB':('White_chess_bishop','cut'),'p_wN':('White_chess_knight_standing','cut'),'p_wP':('White_chess_pawn','cut'),
'p_bK':('Black_chess_king','cut'),'p_bQ':('Black_chess_queen','cut'),'p_bR':('Black_chess_rook','cut'),'p_bB':('Chess_bishop_piece_standing','cut'),'p_bN':('Black_chess_knight','cut'),'p_bP':('Black_chess_pawn','cut'),
'tex_wood_l':('Light_maple_wood','tex'),'tex_wood_d':('Dark_walnut_wood','tex'),'tex_marble_l':('White_marble_flat','tex'),'tex_marble_d':('Green_marble_surface','tex'),
# player avatars
**{f'av_{k}':(p,'cut') for k,p in [('fox','Fox_wearing'),('panda','Sleepy_panda'),('lion','Lion_wearing'),('penguin','Penguin_wearing'),('owl','Owl_wearing'),('cat','Happy_cat'),('turtle','Turtle_with'),('dog','Playful_dog'),('elephant','Elephant_with'),('cheetah','Cheetah_wearing'),('dragon','Dragon_avatar'),('bunny','Cheerful_bunny'),('raccoon','Raccoon_holding'),('bear','Bear_with_chess'),('astro','Astronaut_kid'),('wizard','Wizard_kid'),('pirate','Pirate_kid'),('ninja','Ninja_kid'),('alien','Cute_three-eyed'),('eagle','Golden_eagle_avatar')]},
# achievements
**{f'ach_{k}':(p,'cut') for k,p in [('first_game','Chess_pawn_medal_on'),('first_win','Golden_trophy_and_medal'),('beat_pip','Chick_hatching'),('beat_gm','Crown_on_chess_board'),('beat_titan','Robot_achievement_badge'),('streak7','Achievement_badge_medal_with_ribbon_79d0'),('streak30','Achievement_badge_with_flame'),('puzzle1','Achievement_badge_medal_with_star'),('puzzle100','Stack_of_glowing_puzzle'),('rush','Lightning_bolt_stopwatch_med'),('brilliant','Teal_gem_achievement'),('acc100','Achievement_badge_medal_with_arrow'),('review','Magnifying_glass_reviewing'),('arcade','Knight_jumping_over_tiles'),('online','Globe_and_chess_pieces_medal'),('nolose','Achievement_badge_medal_with_rook'),('fast','Clock_pawn_achievement'),('draw','Achievement_badge_medal_with_ribbon_8cc1'),('rating','Achievement_badge_over_chess'),('lesson','Graduation_cap_and_chess_boo')]},
# leagues & tactics
**{f'lg_{k}':(p,'cut') for k,p in [('wood','Wooden_shield'),('bronze','Bronze_shield'),('silver','Silver_shield'),('gold','Golden_shield_rank'),('platinum','Platinum_rank'),('diamond','Glowing_diamond_shield'),('gm','Rank_emblem_with_crown'),('cup','Golden_tournament_cup'),('podium','Rank_emblem_with_chess_piece'),('ticket','Chess_knight_ticket')]},
**{f'tm_{k}':(p,'cut') for k,p in [('fork','Knight_attacking_two'),('pin','Bishop_pinning'),('skewer','Rook_attacking'),('mate','App_icon_illustrating_chess_chec'),('sacrifice','Queen_chess_piece_moving'),('discovered','App_icon_showing_chess_tactic'),('promotion','Pawn_promotes_to_queen'),('endgame','King_and_pawn_playing'),('opening','Chess_pieces_lining_up'),('defense','App_icon_illustrating_chess_defense')]},
# lessons (scenes)
**{f'ls_{i:02d}':(p,'sq') for i,p in enumerate(['Chess_mascot_introducing_empty','Mascot_demonstrating_pawn','Mascot_riding_L-shape','Mascot_sliding_with_chess_bi','Mascot_standing_on_rook_towe','Mascot_bowing_to_queen','Mascot_protecting_small_king','Mascot_doing_castling','Pawn_becoming_a_queen','Blue_mascot_holding_calendar','Chess_mascot_playing_checkma','Mascot_thinking_about_chess_stal','Mascot_attacking_chess_piece','Mascot_pointing_at_pin','Mascot_opening_chess_center','Mascot_developing_chess','Mascot_playing_chess_endgame','Mascot_counting_material','Blue_mascot_reading_notebook','Chess_mascot_teaching_at_cha'],1)},
# festive
**{f'fx_{k}':(p,'cutw' if k in('snowman','queen_snow','king_winter') else 'cut') for k,p in [('hat_gift','Chess_mascot_wearing_winter_'),('king_winter','Chess_king_as_winter'),('queen_snow','Chess_queen_snow_princess'),('snowman','Chess_pawn_snowman'),('rook_ginger','Chess_rook_gingerbread'),('reindeer','Chess_knight_wearing_reindee'),('ornament','Christmas_ornament'),('firework','Star_firework_over'),('sparkler','Chess_knight_holding_sparkle'),('spring','Blue_chess_knight_with_flowe'),('kite','Blue_chess_knight_flying_kit'),('heart','Chess_pawn_holding_heart'),('cake','Blue_chess_knight_holding_cake'),('diploma','Blue_chess_knight_holding_di'),('cup','Chess_mascot_holding_trophy_'),('autumn','Blue_chess_knight_wearing_sc'),('rain','Chess_knight_holding_umbrell'),('summer','Blue_chess_knight_eating_ice'),('lantern','Chess_knight_holding_lantern'),('hug','Chess_knight_mascot_giving_h')]},
}
M.update({'m_review':('Blue_chess_knight_examining','cut'),'c_blun':('Blue_chess_knight_facepalming','cut'),'m_flag':('Blue_chess_knight_holding_flag','cut'),
'ic_arcade':('Blue_chess_knight_jumping_tiles','cut'),'m_wow':('Blue_chess_knight_mascot_amazed','cut'),'m_mute':('Blue_chess_knight_mascot_shushing','cut'),
'c_great':('Blue_chess_knight_mascot_standing','cut'),'c_inac':('Blue_chess_knight_mascot_tilting','cut'),'m_share':('Blue_chess_knight_throwing_plane','cut'),
'c_good':('Blue_chess_mascot_nodding','cut'),'m_hint':('Chess_knight_holding_light','cut'),'m_draw':('Chess_knight_shaking_hands_with','cut'),
'c_best':('Chess_mascot_giving_thumbs_up','cut'),'fx_kite':('Chess_mascot_holding_flying','cut'),'fx_cup':('Chess_mascot_holding_golden_cup','cut'),
'c_miss':('Chess_mascot_looking_at_target','cut'),'c_mist':('Chess_mascot_looking_worried','cut'),'lose_kofi':('Man_holding_drum_smiling','cut'),
'm_hop':('Mascot_chess_piece_jumping','cut'),'m_puzzle':('Mascot_holding_puzzle_piece','cut')})
