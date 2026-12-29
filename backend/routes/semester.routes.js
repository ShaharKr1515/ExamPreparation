import { Router } from 'express';
import { findSubjectByName } from '../services/examService.js';
import * as semester from '../services/semesterService.js';

const router = Router({mergeParams:true});
router.use((req, res, next) => {
    const subject = findSubjectByName(req.params.subject);
    if (!subject) return res.status(404).json({error:'הקורס לא נמצא.'});
    req.semesterSubject = subject;
    next();
});
router.patch('/', (req,res) => res.json(semester.updateSemesterDates(req.semesterSubject, req.body)));
router.post('/events', (req,res) => res.status(201).json(semester.createSemesterEvent(req.semesterSubject, req.body)));
router.patch('/events/:id', (req,res) => res.json(semester.updateSemesterEvent(req.semesterSubject, req.params.id, req.body)));
router.delete('/events/:id', (req,res) => res.json(semester.deleteSemesterEvent(req.semesterSubject, req.params.id)));
export default router;
