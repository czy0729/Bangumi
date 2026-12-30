/*
 * @Author: czy0729
 * @Date: 2023-12-16 10:35:15
 * @Last Modified by: czy0729
 * @Last Modified time: 2026-08-25 05:11:25
 */
import Anitabi from '../anitabi'
import Blog from '../blog'
import Box from '../box'
import Catalog from '../catalog'
import Character from '../character'
import Comic from '../comic'
import Comment from '../comment'
import Ep from '../ep'
import Game from '../game'
import Info from '../info'
import Like from '../like'
import Lock from '../lock'
import Rating from '../rating'
import Recent from '../recent'
import Relations from '../relations'
import SMB from '../smb'
import Staff from '../staff'
import Summary from '../summary'
import Tags from '../tags'
import Thumbs from '../thumbs'
import Topic from '../topic'
import TrackComment from '../track-comment'
import {
  TITLE_ANITABI,
  TITLE_BLOG,
  TITLE_CATALOG,
  TITLE_CHARACTER,
  TITLE_COMIC,
  TITLE_COMMENT,
  TITLE_GAME,
  TITLE_LIKE,
  TITLE_RATING,
  TITLE_RECENT,
  TITLE_RELATIONS,
  TITLE_STAFF,
  TITLE_TOPIC
} from '../../ds'

/**
 * 顶部区块 (按渲染顺序)
 * @defer 为 true 的区块在切页动画完成后才渲染
 */
export const TopEls = [
  { el: Lock, defer: true },
  { el: Box, defer: false },
  { el: Ep, defer: false },
  { el: SMB, defer: true },
  { el: Tags, defer: false },
  { el: Summary, defer: false },
  { el: Thumbs, defer: true },
  { el: Info, defer: true }
] as const

const blocks = [
  [TITLE_GAME, Game],
  [TITLE_RATING, Rating],
  [TITLE_CHARACTER, Character],
  [TITLE_STAFF, Staff],
  [TITLE_ANITABI, Anitabi],
  [TITLE_COMIC, Comic],
  [TITLE_RELATIONS, Relations],
  [TITLE_CATALOG, Catalog],
  [TITLE_LIKE, Like],
  [TITLE_BLOG, Blog],
  [TITLE_TOPIC, Topic],
  [TITLE_RECENT, Recent],
  [TITLE_COMMENT, Comment],
  ['', TrackComment]
] as const

export const BottomEls = blocks.map(([, el]) => el)

export const blockCount = (name: string) => blocks.findIndex(([title]) => title === name) + 1
