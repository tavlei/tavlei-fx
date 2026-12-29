// Timing advice for the person looking at the call. Keep event keys and
// variable names stable across languages so the snippets still match.
const notes = {
  landing: {
    en: 'Use the first ground contact after a jump or fall. Play the effect once per landing.',
    ru: 'Передайте в landingPoint точку первого касания земли после прыжка или падения. Запускайте эффект один раз за приземление.',
    zh: '将跳跃或下落后首次接触地面的位置传给 landingPoint。每次落地只触发一次。',
    ja: 'ジャンプや落下の後、最初に地面に触れた位置を landingPoint に渡します。着地ごとに一度だけ再生します。',
  },
  jump: {
    en: 'Capture takeoffPoint at the feet when the game accepts the jump, before the actor moves upward.',
    ru: 'Сохраните точку под ногами в takeoffPoint, когда игра разрешила прыжок и персонаж ещё не оторвался от земли.',
    zh: '跳跃成功时，在角色离地前将脚下的位置保存到 takeoffPoint。',
    ja: 'ジャンプが確定したら、キャラクターが地面を離れる前に足元の位置を takeoffPoint に保存します。',
  },
  step: {
    en: 'Sample footPoint under the planted foot at each animation contact. Try walking, running and stopping.',
    ru: 'В момент касания возьмите footPoint под опорной ногой. Проверьте ходьбу, бег и остановку.',
    zh: '在脚掌着地的动画帧采样 footPoint。试着行走、奔跑和停下。',
    ja: '足が接地するフレームで足元の位置を footPoint に渡します。歩行、走行、停止を試します。',
  },
  hit: {
    en: 'Use the collision contact as hitPoint. Wait for a confirmed hit so a miss stays clear.',
    ru: 'Передайте точку контакта в hitPoint после подтверждения попадания. Проверьте промах.',
    zh: '确认命中后，将碰撞接触点传给 hitPoint。未命中时不应播放。',
    ja: '命中が確定したら接触点を hitPoint に渡します。外れたときに再生されないことも確認します。',
  },
  pathHit: {
    en: 'On a confirmed hit, pass a point on the incoming path as origin and the collision contact as hitPoint.',
    ru: 'При попадании передайте точку на траектории до столкновения в origin, а точку контакта в hitPoint.',
    zh: '命中时，origin 取碰撞之前轨迹上的一点，hitPoint 取碰撞接触点。',
    ja: '命中時、衝突直前の軌道上の点を origin に、接触点を hitPoint に渡します。',
  },
  spawn: {
    en: 'Read spawnPoint after the actor is in position. Check two spawns from the same pool.',
    ru: 'Считайте spawnPoint после установки персонажа на место. Проверьте повторное появление объекта из пула.',
    zh: '角色就位后读取 spawnPoint。测试同一池对象的两次生成。',
    ja: '配置が終わってから spawnPoint を読み取ります。プールから同じオブジェクトを二度出して確認します。',
  },
  death: {
    en: 'Save lastPosition before removing or recycling the actor. The effect should finish at that position.',
    ru: 'Сохраните lastPosition до удаления персонажа или возврата в пул. Эффект должен доиграть на месте.',
    zh: '在移除或回收角色前保存 lastPosition，让特效在原地播完。',
    ja: 'キャラクターを削除または回収する前に lastPosition を保存し、元の位置で最後まで再生します。',
  },
  pickup: {
    en: 'Save itemPoint before the pickup disappears. Play only after the inventory accepts the item.',
    ru: 'Сохраните itemPoint до исчезновения предмета. Запустите эффект после добавления предмета в инвентарь.',
    zh: '在物品消失前保存 itemPoint，确认物品放入背包后再播放。',
    ja: 'アイテムが消える前に itemPoint を保存し、入手が確定してから再生します。',
  },
  cast: {
    en: 'Use castPoint at spell release. Check that an interrupted cast produces no burst.',
    ru: 'Передайте castPoint при срабатывании заклинания. Проверьте отмену до срабатывания.',
    zh: '法术释放时传入 castPoint。施法中断时不应触发。',
    ja: '発動時の位置を castPoint に渡します。詠唱を中断したときに再生されないことを確認します。',
  },
  launch: {
    en: 'At launch, take origin from the hand or muzzle and aimPoint from the destination. Let the game resolve hits.',
    ru: 'В момент выстрела передайте положение руки или ствола в origin, а точку прицеливания в aimPoint. Попадание определяет игра.',
    zh: '发射时，将手部或枪口位置传给 origin，瞄准点传给 aimPoint。由游戏判定命中。',
    ja: '発射時の手元や銃口の位置を origin に、狙った位置を aimPoint に渡します。命中はゲーム側で判定します。',
  },
  homing: {
    en: 'Attach wand to the hand or muzzle and pass the moving target itself. Test a sidestep during flight.',
    ru: 'Закрепите wand на руке или у ствола. Передайте сам объект target и проверьте, что снаряд поворачивает вслед за ним.',
    zh: '将 wand 绑在手部或枪口，传入移动中的 target 对象。让目标侧移，检查弹道是否跟随。',
    ja: 'wand を手元や銃口に取り付け、移動中の target 自体を渡します。標的が横に動いたときの追尾を確認します。',
  },
  dash: {
    en: 'Use the actual start and end of the dash. Try a wall that cuts the dash short.',
    ru: 'Передайте фактические точки начала и конца рывка. Проверьте короткий рывок в стену.',
    zh: '使用冲刺实际的起点和终点。测试被墙挡住的短距离冲刺。',
    ja: 'ダッシュの実際の始点と終点を使います。壁に当たって途中で止まる場合も試します。',
  },
  swing: {
    en: 'Sample the weapon’s start and end points from the attack animation. Try the reverse swing too.',
    ru: 'Возьмите точки начала и конца взмаха из анимации атаки. Проверьте обратный взмах.',
    zh: '从攻击动画中获取武器挥动的起点和终点。也测试反向挥动。',
    ja: '攻撃アニメーションから武器を振る始点と終点を取ります。逆方向の振りも確認します。',
  },
  flight: {
    en: 'Start once on takeoff. Keep the handle on the actor and stop it on landing, cancellation or despawn.',
    ru: 'Запустите эффект при взлёте. Сохраните handle у персонажа и остановите эффект при посадке, отмене полёта или удалении персонажа.',
    zh: '起飞时启动一次，将 handle 保存在角色上。着陆、取消飞行或移除角色时停止。',
    ja: '離陸時に一度だけ開始し、キャラクターごとに handle を保存します。着地、飛行中断、消滅時に停止します。',
  },
  equip: {
    en: 'Keep one handle per actor. Stop it before replacing or removing the item.',
    ru: 'Храните один handle на персонажа. Остановите эффект перед сменой или снятием предмета.',
    zh: '每个角色保留一个 handle。更换或卸下装备前停止特效。',
    ja: 'キャラクターごとに handle を一つ保持し、装備の交換や解除の前に停止します。',
  },
  moving: {
    en: 'Start once when movement begins. Stop on rest or despawn, then check a restart.',
    ru: 'Запустите эффект в начале движения. Завершите его, когда персонаж остановится или исчезнет. Проверьте повторный старт.',
    zh: '开始移动时启动一次。静止或移除角色时停止，再测试重新移动。',
    ja: '移動開始時に一度再生し、停止時や消滅時に止めます。再び動き始める場合も確認します。',
  },
  place: {
    en: 'Keep one handle at worldPoint per placed object. Moving the caster should leave the effect in place.',
    ru: 'Храните отдельный handle для каждого объекта в worldPoint. Если заклинатель уйдёт, эффект должен остаться на месте.',
    zh: '每次放置都在 worldPoint 保留独立的 handle。施法者移动后，特效应留在原地。',
    ja: '配置ごとに worldPoint で handle を保持します。術者が移動してもその場に残ることを確認します。',
  },
  channel: {
    en: 'Start once when casting begins. Stop on release, interruption or removal of the caster.',
    ru: 'Запустите эффект в начале заклинания. Остановите, когда оно сработает, прервётся или заклинатель исчезнет.',
    zh: '开始施法时启动一次。法术释放、被打断或施法者消失时停止。',
    ja: '詠唱開始時に一度だけ再生します。発動、中断、術者の消滅時に停止します。',
  },
  status: {
    en: 'Set durationSeconds to the remaining lifetime. Check reapplication and early removal.',
    ru: 'Передайте в durationSeconds оставшееся время действия статуса. Проверьте обновление и досрочное снятие.',
    zh: '把剩余持续时间传给 durationSeconds。检查刷新状态和提前移除。',
    ja: '残り時間を durationSeconds に渡します。再付与と途中解除も確認します。',
  },
};
export function eventNote(lang, event) {
  const key = event.live ? 'homing' : event.key === 'hit' && event.from ? 'pathHit' : event.key;
  return notes[key][lang];
}
